/**
 * SQL Tokenizer & AST-based Validator for QueryMind AI
 * Performs lexing/parsing to ensure that only read-only statements are allowed
 * and blocks all data-modifying or structure-modifying queries.
 */

class SQLValidator {
  /**
   * Tokenizes a SQL string into a stream of tokens, correctly ignoring
   * contents of strings (single/double quotes) and comments.
   */
  static tokenize(sql) {
    const tokens = [];
    let i = 0;
    const len = sql.length;

    while (i < len) {
      const char = sql[i];

      // 1. Skip whitespace
      if (/\s/.test(char)) {
        i++;
        continue;
      }

      // 2. Handle block comments /* ... */
      if (char === '/' && sql[i + 1] === '*') {
        i += 2;
        while (i < len && !(sql[i] === '*' && sql[i + 1] === '/')) {
          i++;
        }
        i += 2; // skip */
        continue;
      }

      // 3. Handle line comments -- ...
      if (char === '-' && sql[i + 1] === '-') {
        i += 2;
        while (i < len && sql[i] !== '\n' && sql[i] !== '\r') {
          i++;
        }
        continue;
      }

      // 4. Handle string literals (single quotes)
      if (char === "'") {
        let str = "'";
        i++;
        while (i < len) {
          if (sql[i] === "'" && sql[i - 1] !== '\\') {
            str += "'";
            i++;
            break;
          }
          str += sql[i];
          i++;
        }
        tokens.push({ type: 'STRING', value: str });
        continue;
      }

      // 5. Handle double quoted identifiers or strings
      if (char === '"') {
        let str = '"';
        i++;
        while (i < len) {
          if (sql[i] === '"' && sql[i - 1] !== '\\') {
            str += '"';
            i++;
            break;
          }
          str += sql[i];
          i++;
        }
        tokens.push({ type: 'STRING', value: str });
        continue;
      }

      // 6. Handle backtick identifiers (MySQL)
      if (char === '`') {
        let str = '`';
        i++;
        while (i < len) {
          if (sql[i] === '`') {
            str += '`';
            i++;
            break;
          }
          str += sql[i];
          i++;
        }
        tokens.push({ type: 'IDENTIFIER', value: str });
        continue;
      }

      // 7. Handle delimiters and operators
      if (/[(),;=<>!+\-*/]/.test(char)) {
        tokens.push({ type: 'OPERATOR', value: char });
        i++;
        continue;
      }

      // 8. Handle numbers and words (identifiers/keywords)
      let word = '';
      while (i < len && /[a-zA-Z0-9_$.]/.test(sql[i])) {
        word += sql[i];
        i++;
      }

      if (word) {
        if (/^\d+(\.\d+)?$/.test(word)) {
          tokens.push({ type: 'NUMBER', value: word });
        } else {
          tokens.push({ type: 'KEYWORD', value: word.toUpperCase() });
        }
      } else {
        // Fallback for unrecognized characters
        i++;
      }
    }

    return tokens;
  }

  /**
   * Splits a stream of tokens into individual statements by semicolon ';'
   */
  static splitStatements(tokens) {
    const statements = [];
    let current = [];

    for (const token of tokens) {
      if (token.type === 'OPERATOR' && token.value === ';') {
        if (current.length > 0) {
          statements.push(current);
          current = [];
        }
      } else {
        current.push(token);
      }
    }

    if (current.length > 0) {
      statements.push(current);
    }

    return statements;
  }

  /**
   * Validates a SQL query.
   * Returns { valid: boolean, error: string | null }
   */
  static validate(sql) {
    if (!sql || typeof sql !== 'string') {
      return { valid: false, error: 'Query is empty' };
    }

    try {
      const tokens = this.tokenize(sql);
      const statements = this.splitStatements(tokens);

      if (statements.length === 0) {
        return { valid: false, error: 'No SQL statements found' };
      }

      const allowedRoots = ['SELECT', 'SHOW', 'DESCRIBE', 'EXPLAIN', 'WITH'];
      const blockedKeywords = ['DELETE', 'DROP', 'ALTER', 'UPDATE', 'INSERT', 'TRUNCATE', 'CREATE', 'REPLACE', 'RENAME', 'GRANT', 'REVOKE', 'MERGE'];

      for (let sIdx = 0; sIdx < statements.length; sIdx++) {
        const stmt = statements[sIdx];
        
        // Find the first meaningful keyword
        let rootKeywordToken = null;
        for (const token of stmt) {
          // Skip initial opening parenthesis (often used in union or subqueries)
          if (token.type === 'OPERATOR' && token.value === '(') {
            continue;
          }
          if (token.type === 'KEYWORD') {
            rootKeywordToken = token;
            break;
          }
          // If we hit a string or identifier before a keyword, it's not a standard query root
          if (token.type === 'IDENTIFIER' || token.type === 'STRING') {
            break;
          }
        }

        if (!rootKeywordToken) {
          return {
            valid: false,
            error: `Statement #${sIdx + 1} does not start with a valid command. Only SELECT, SHOW, DESCRIBE, EXPLAIN, WITH are allowed.`
          };
        }

        const root = rootKeywordToken.value;
        if (!allowedRoots.includes(root)) {
          return {
            valid: false,
            error: `Unauthorized operation '${root}' in statement #${sIdx + 1}. QueryMind AI only allows read-only queries (SELECT, SHOW, DESCRIBE, EXPLAIN, WITH).`
          };
        }

        // Scan the rest of the statement for blocked keywords
        for (const token of stmt) {
          if (token.type === 'KEYWORD' && blockedKeywords.includes(token.value)) {
            return {
              valid: false,
              error: `Blocked keyword '${token.value}' detected in statement #${sIdx + 1}. Write operations are strictly prohibited.`
            };
          }
        }
      }

      return { valid: true, error: null };
    } catch (err) {
      return { valid: false, error: `SQL parsing error during validation: ${err.message}` };
    }
  }

  /**
   * Express middleware to validate SQL in incoming requests
   */
  static middleware(req, res, next) {
    const { sql } = req.body;
    if (!sql) {
      return res.status(400).json({ success: false, error: 'No SQL query provided in request body.' });
    }

    const check = SQLValidator.validate(sql);
    if (!check.valid) {
      return res.status(403).json({ success: false, securityError: true, error: check.error });
    }

    next();
  }
}

module.exports = SQLValidator;
