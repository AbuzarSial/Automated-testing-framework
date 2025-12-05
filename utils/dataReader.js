/**
 * Data Reader Utility
 * 
 * Supports multiple data sources:
 * - JSON files
 * - CSV files
 * - Excel files (.xlsx)
 * - Database (MySQL/PostgreSQL)
 * - Redis cache
 * 
 * Used for data-driven testing with scenario outlines.
 */

const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');
const XLSX = require('xlsx');

class DataReader {
  /**
   * Read JSON file and return parsed data
   * @param {string} filename - JSON filename (relative to data/ directory)
   * @returns {Object} Parsed JSON data
   */
  static readJSON(filename) {
    const filePath = path.join(__dirname, '../data', filename);
    try {
      const fileContent = fs.readFileSync(filePath, 'utf8');
      return JSON.parse(fileContent);
    } catch (error) {
      throw new Error(`Error reading JSON file ${filename}: ${error.message}`);
    }
  }

  /**
   * Read CSV file and return array of objects
   * @param {string} filename - CSV filename (relative to data/ directory)
   * @returns {Promise<Array>} Array of objects (one per row)
   */
  static async readCSV(filename) {
    return new Promise((resolve, reject) => {
      const filePath = path.join(__dirname, '../data', filename);
      const results = [];
      
      if (!fs.existsSync(filePath)) {
        reject(new Error(`CSV file not found: ${filename}`));
        return;
      }
      
      fs.createReadStream(filePath)
        .pipe(csv())
        .on('data', (data) => results.push(data))
        .on('end', () => resolve(results))
        .on('error', (error) => reject(new Error(`Error reading CSV file ${filename}: ${error.message}`)));
    });
  }

  /**
   * Read Excel file and return array of objects
   * @param {string} filename - Excel filename (relative to data/ directory)
   * @param {string} sheetName - Sheet name (optional, defaults to first sheet)
   * @returns {Array} Array of objects (one per row)
   */
  static readExcel(filename, sheetName = null) {
    try {
      const filePath = path.join(__dirname, '../data', filename);
      
      if (!fs.existsSync(filePath)) {
        throw new Error(`Excel file not found: ${filename}`);
      }
      
      const workbook = XLSX.readFile(filePath);
      const sheet = sheetName 
        ? workbook.Sheets[sheetName] 
        : workbook.Sheets[workbook.SheetNames[0]];
      
      return XLSX.utils.sheet_to_json(sheet);
    } catch (error) {
      throw new Error(`Error reading Excel file ${filename}: ${error.message}`);
    }
  }

  /**
   * Read data from database
   * @param {string} query - SQL query
   * @param {Object} config - Database configuration (optional, uses env vars)
   * @returns {Promise<Array>} Query results
   */
  static async readFromDB(query, config = null) {
    try {
      const mysql = require('mysql2/promise');
      
      const dbConfig = config || {
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'testdb',
        port: process.env.DB_PORT || 3306
      };
      
      const connection = await mysql.createConnection(dbConfig);
      const [rows] = await connection.execute(query);
      await connection.end();
      
      return rows;
    } catch (error) {
      // If mysql2 is not installed or DB is not available, return empty array
      if (error.code === 'MODULE_NOT_FOUND') {
        console.warn('mysql2 not installed. Database functionality disabled.');
        return [];
      }
      throw new Error(`Error reading from database: ${error.message}`);
    }
  }

  /**
   * Read data from Redis cache
   * @param {string} key - Redis key
   * @returns {Promise<string|Object>} Cached value
   */
  static async readFromRedis(key) {
    try {
      const redis = require('redis');
      
      const client = redis.createClient({
        host: process.env.REDIS_HOST || 'localhost',
        port: process.env.REDIS_PORT || 6379,
        password: process.env.REDIS_PASSWORD || undefined
      });
      
      await client.connect();
      const value = await client.get(key);
      await client.quit();
      
      // Try to parse as JSON, return as string if not JSON
      try {
        return JSON.parse(value);
      } catch {
        return value;
      }
    } catch (error) {
      // If redis is not installed or Redis is not available, return null
      if (error.code === 'MODULE_NOT_FOUND') {
        console.warn('redis not installed. Redis functionality disabled.');
        return null;
      }
      throw new Error(`Error reading from Redis: ${error.message}`);
    }
  }

  /**
   * Get test user data from JSON
   * @param {string} type - 'valid', 'invalid', or 'empty'
   * @returns {Array} Array of user objects
   */
  static getTestUsers(type = 'valid') {
    const data = this.readJSON('test-users.json');
    return data[`${type}Users`] || data.validUsers || [];
  }

  /**
   * Get search keywords from JSON
   * @param {string} type - 'valid' or 'invalid'
   * @returns {Array} Array of keyword objects
   */
  static getSearchKeywords(type = 'valid') {
    const data = this.readJSON('search-keywords.json');
    return data[`${type}Keywords`] || data.validKeywords || [];
  }

  /**
   * Get form data from JSON
   * @param {string} formType - 'contactForm' or 'registrationForm'
   * @param {string} dataType - 'valid' or 'invalid'
   * @returns {Object|Array} Form data
   */
  static getFormData(formType = 'contactForm', dataType = 'valid') {
    const data = this.readJSON('form-data.json');
    return data[formType]?.[dataType] || data[formType]?.valid || {};
  }

  /**
   * Get test data from Excel
   * @param {string} filename - Excel filename
   * @param {string} sheetName - Sheet name (optional)
   * @returns {Array} Array of test data objects
   */
  static getTestDataFromExcel(filename, sheetName = null) {
    return this.readExcel(filename, sheetName);
  }

  /**
   * Get test data from CSV
   * @param {string} filename - CSV filename
   * @returns {Promise<Array>} Array of test data objects
   */
  static async getTestDataFromCSV(filename) {
    return await this.readCSV(filename);
  }
}

module.exports = DataReader;
