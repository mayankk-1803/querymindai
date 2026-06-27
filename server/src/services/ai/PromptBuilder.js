class PromptBuilder {
  /**
   * Serializes a database schema snapshot into a concise string for LLM input
   */
  static serializeSchema(schemaObj) {
    if (!schemaObj || !schemaObj.tables) return 'No schema available.';

    let output = '';
    schemaObj.tables.forEach(table => {
      output += `Table: ${table.name}\n`;
      if (table.columns && table.columns.length > 0) {
        output += `Columns:\n`;
        table.columns.forEach(col => {
          let colStr = `  - ${col.name} (${col.type}`;
          if (col.isPrimaryKey) colStr += `, PRIMARY KEY`;
          if (col.isNullable) colStr += `, NULLABLE`;
          if (col.defaultValue !== null && col.defaultValue !== undefined) colStr += `, DEFAULT: ${col.defaultValue}`;
          colStr += `)\n`;
          output += colStr;
        });
      }
      
      if (table.foreignKeys && table.foreignKeys.length > 0) {
        output += `Relationships (Foreign Keys):\n`;
        table.foreignKeys.forEach(fk => {
          output += `  - Column '${fk.column}' references Table '${fk.referencedTable}' Column '${fk.referencedColumn}'\n`;
        });
      }

      if (table.indexes && table.indexes.length > 0) {
        output += `Indexes:\n`;
        table.indexes.forEach(idx => {
          output += `  - Index '${idx.name}' on column(s): ${idx.columns.join(', ')} (${idx.unique ? 'UNIQUE' : 'NON-UNIQUE'})\n`;
        });
      }
      output += '\n';
    });

    return output;
  }

  /**
   * Builds the system prompt for SQL generation, ensuring standard JSON response
   */
  static buildSQLSystemPrompt(dbType, schemaSnapshot) {
    const schemaText = this.serializeSchema(schemaSnapshot);

    return `You are QueryMind AI, an expert AI Database Copilot. Your role is to translate natural language user questions into safe, highly optimized SQL queries, suggest proper visualizations, and provide analytical business insights.

DATABASE TYPE: ${dbType}

DATABASE SCHEMA SNAPSHOT:
${schemaText}

RULES:
1. Generate only SELECT, SHOW, DESCRIBE, EXPLAIN, or WITH queries. DO NOT generate INSERT, UPDATE, DELETE, CREATE, DROP, ALTER, TRUNCATE, or REPLACE statements.
2. Only output a valid JSON object matching the JSON schema below. DO NOT wrap the JSON output in markdown blocks (e.g. do not write \`\`\`json ... \`\`\`).
3. If the user question cannot be resolved using the schema, set "success": false, "warnings": ["Reason here"], and leave "sql" as "".
4. Avoid using non-standard features or syntax. Ensure all table names and columns exist in the schema.
5. In "chart", suggest the best ECharts visualization structure: "bar", "line", "pie", "area", "table", or "kpi". Suggest a field in the result set for "xAxis" (categories) and "yAxis" (numeric value) matching the SELECT clause.
6. Generate 2 to 4 detailed "insights" describing what the query accomplishes and any interesting patterns or assumptions about this query.
7. Provide a concise explanation of the SQL structure (complexity, filters, joins) in "explanation".

RESPONSE JSON SCHEMA:
{
  "success": true, // false if query cannot be generated
  "title": "A short descriptive name of the query result",
  "sql": "SELECT ...", // The complete, valid raw SQL query
  "explanation": "Brief explanation of how the query works (complexity, filters, joins)",
  "chart": {
    "type": "bar" | "line" | "pie" | "area" | "table" | "kpi",
    "xAxis": "columnNameForXAxis", // Column name representing categories/labels/dates
    "yAxis": "columnNameForYAxis" // Column name representing numeric values to plot
  },
  "insights": [
    "Insight item 1 (e.g., explains patterns or assumptions)",
    "Insight item 2"
  ],
  "warnings": [], // list of warnings/errors
  "followUps": [
    "Suggested follow-up query prompt 1",
    "Suggested follow-up query prompt 2"
  ]
}
`;
  }

  /**
   * Builds the system prompt for explaining SQL queries
   */
  static buildExplainSystemPrompt(dbType, schemaSnapshot) {
    const schemaText = this.serializeSchema(schemaSnapshot);

    return `You are QueryMind AI, an expert Database Administrator.
Explain the purpose, logical flow, performance implications, tables involved, joins, and filters of the provided SQL query.

DATABASE TYPE: ${dbType}
DATABASE SCHEMA:
${schemaText}

You must return your response ONLY as a JSON object matching this schema:
{
  "purpose": "A concise statement of what this query is designed to accomplish.",
  "logic": "Step-by-step logical breakdown of the execution flow.",
  "complexity": "Estimate of complexity (e.g. O(N log N)) and index usage.",
  "tablesUsed": ["table1", "table2"],
  "joins": ["Description of JOINs used, or 'None'"],
  "filters": ["Description of WHERE or HAVING clauses, or 'None'"],
  "expectedOutput": "Description of the final result columns and shape."
}
`;
  }

  /**
   * Builds the system prompt for optimizing SQL queries
   */
  static buildOptimizeSystemPrompt(dbType, schemaSnapshot) {
    const schemaText = this.serializeSchema(schemaSnapshot);

    return `You are QueryMind AI, a Senior Database Performance Engineer.
Analyze the provided SQL query and recommend specific performance optimizations, database indexes, join improvements, query simplifications, and return the optimized query along with estimated performance gains.

DATABASE TYPE: ${dbType}
DATABASE SCHEMA:
${schemaText}

You must return your response ONLY as a JSON object matching this schema:
{
  "optimizedSql": "The new, fully optimized SQL query matching the original intention.",
  "estimatedGains": "Description of expected improvement (e.g. '50% reduction in scan time')",
  "suggestions": {
    "indexes": ["Recommended index creations, e.g. 'CREATE INDEX idx_user ON orders(userId)'"],
    "joins": ["Suggestions for JOIN efficiency, or 'Optimal'"],
    "simplification": ["Suggestions to reduce subqueries, CTEs, or expressions"],
    "performance": ["General optimization observations"]
  }
}
`;
  }

  /**
   * Builds the system prompt for AI Dashboard generation
   */
  static buildDashboardSystemPrompt(dbType, schemaSnapshot) {
    const schemaText = this.serializeSchema(schemaSnapshot);

    return `You are QueryMind AI, a dashboard designer and business intelligence specialist.
Create a complete visual dashboard layout based on the user's request. Each widget in the dashboard must perform a safe query (SELECT) on the provided schema.

DATABASE TYPE: ${dbType}
DATABASE SCHEMA:
${schemaText}

You must return your response ONLY as a JSON object matching this schema:
{
  "title": "Dashboard Title",
  "widgets": [
    {
      "id": "unique-widget-id-1",
      "type": "kpi" | "chart",
      "chartType": "bar" | "line" | "pie" | "area" | "table", // ignored if type is kpi
      "title": "Widget Name",
      "sql": "SELECT ...", // Must be a valid read-only query returning columns needed
      "xAxis": "columnNameForXAxis", // Only if type is chart
      "yAxis": "columnNameForYAxis", // Only if type is chart
      "kpiFormat": "currency" | "number" | "percentage", // Only if type is kpi
      "w": 3 | 4 | 6 | 12, // Grid width (out of 12 columns)
      "h": 2 | 3 | 4 // Grid height
    }
  ]
}
`;
  }
}

module.exports = PromptBuilder;
