# Contributing Guide

## How to Contribute

We welcome contributions! This guide will help you get started.

## Development Workflow

### 1. Fork and Clone

```bash
# Fork the repository on GitHub
# Then clone your fork
git clone https://github.com/your-username/SQE_final_project.git
cd SQE_final_project
```

### 2. Create Branch

```bash
git checkout -b feature/your-feature-name
# or
git checkout -b fix/your-bug-fix
```

### 3. Make Changes

- Write code following existing patterns
- Add tests for new features
- Update documentation
- Follow code style guidelines

### 4. Test Your Changes

```bash
# Run all tests
npm test

# Run specific tests
npm test -- --tags "@smoke"

# Check code quality
npm run lint  # If available
```

### 5. Commit Changes

```bash
git add .
git commit -m "feat: Add new feature description"
```

**Commit Message Format**:
- `feat:` - New feature
- `fix:` - Bug fix
- `docs:` - Documentation changes
- `test:` - Test additions/changes
- `refactor:` - Code refactoring
- `chore:` - Maintenance tasks

### 6. Push and Create Pull Request

```bash
git push origin feature/your-feature-name
```

Then create a Pull Request on GitHub.

## Pull Request Process

### Before Submitting PR

1. **Update Documentation**: Update README or docs if needed
2. **Add Tests**: Ensure new features have tests
3. **Run Tests**: All tests must pass
4. **Check CI**: Ensure GitHub Actions pass
5. **Update Changelog**: Document your changes

### PR Checklist

- [ ] Code follows project style
- [ ] Tests added/updated
- [ ] All tests pass
- [ ] Documentation updated
- [ ] No console errors
- [ ] Screenshots added (if UI changes)

### PR Review Process

1. PR is reviewed by maintainers
2. Address review comments
3. Once approved, PR is merged
4. Feature is included in next release

## Code Style Guidelines

### JavaScript/Node.js

- Use ES6+ features
- Follow async/await pattern
- Use meaningful variable names
- Add JSDoc comments for functions
- Keep functions small and focused

### Gherkin/Feature Files

- Use clear, business-readable language
- Follow Given-When-Then structure
- Use tags for categorization
- Add descriptions to features

### Page Objects

- One class per page
- Locators as class properties
- Methods for page interactions
- Inherit from BasePage

## Adding New Features

### 1. New Test Scenario

1. Create feature file in `features/`
2. Add step definitions in `step-definitions/`
3. Create page object in `pages/`
4. Add test data in `data/`

### 2. New Data Source

1. Extend `DataReader` class
2. Add static method
3. Update documentation
4. Add example usage

### 3. New Browser Support

1. Update `hooks.js` browser selection
2. Add browser option in config
3. Test on new browser
4. Update documentation

## Reporting Issues

### Bug Reports

Use the bug report template:
1. Go to Issues
2. Click "New Issue"
3. Select "Bug Report"
4. Fill in all sections

### Feature Requests

Use the feature request template:
1. Go to Issues
2. Click "New Issue"
3. Select "Feature Request"
4. Describe the feature

## Testing Guidelines

### Writing Tests

- One assertion per test when possible
- Use descriptive scenario names
- Add tags for categorization
- Include both positive and negative cases

### Test Data

- Use realistic test data
- Keep test data in `data/` directory
- Use appropriate data source (JSON/CSV/Excel/DB)

## Documentation

### Updating Documentation

- Keep README.md updated
- Add examples for new features
- Update architecture docs if structure changes
- Keep setup guide current

### Code Comments

- Add JSDoc for public methods
- Explain complex logic
- Document why, not what

## Questions?

- Open an issue for questions
- Check existing issues/PRs
- Review documentation

## Code of Conduct

- Be respectful
- Welcome newcomers
- Focus on constructive feedback
- Help others learn

Thank you for contributing! 🎉

