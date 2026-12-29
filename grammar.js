module.exports = grammar({
  name: 'language',

  extras: $ => [/\s/, $.comment],

  rules: {
    program: $ => repeat(choice($.statement)),

    comment: $ => choice(
      seq('//', optional(/[^\n]+/)),
      seq('"""', optional(/[^"]|\\["]+/), '"""'),
    ),

    statement: $ => choice(
      $.expressionStatement,
      $.compoundStatement,
      $.ifStatement,
      $.returnStatement,
      $.declStatement,
      $.assignmentStatement,
    ),

    compoundStatement: $ => seq('{', repeat($.statement), '}'),
    expressionStatement: $ => seq($.expression, ';'),

    ifStatement: $ => seq(
      'if', $.expression, $.compoundStatement,
      repeat(seq('elif', $.expression, $.compoundStatement)),
      optional(seq('else', $.compoundStatement)),
    ),

    returnStatement: $ => seq('return', $.expression, ';'),
    assignmentStatement: $ => seq($.identifier, $.assignmentOperator, $.expression, ';'),

    declStatement: $ => choice($.funcDecl, $.varDecl),

    funcDecl: $ => seq(
      'func', $.identifier, '(', $.paramList, ')', '->', $.type,
      $.compoundStatement,
    ),
    varDecl: $ => seq($.identifier, ":", $.type, optional(seq('=', $.expression)), ';'),

    expression: $ => choice(
      $.unaryExpr,
      $.binaryExpr,
      $.callExpr,
      $.intExpr,
      $.floatExpr,
      $.stringExpr,
      $.boolExpr,
      $.noneExpr,
      $.identifier,
    ),

    unaryExpr: $ => seq(choice('-', '!'), $.expression),
    binaryExpr: $ => prec.left(1, seq($.expression, $.binaryOperator, $.expression)),
    callExpr: $ => seq($.identifier, '(', $.argList, ')'),
    intExpr: $ => seq(optional('-'), /\d+/),
    floatExpr: $ => seq(optional('-'), /\d+\.\d+/),
    stringExpr: $ => token(/"(?:[^"\\\r\n]|\\["\\nrt])*"/),
    boolExpr: $ => choice('true', 'false'),
    noneExpr: $ => 'none',

    identifier: $ => /[A-Za-z_][A-Za-z0-9_]*/,
    type: $ => choice('int', 'float', 'string', 'bool', 'none', 'dynamic'),

    binaryOperator: $ => choice('+', '-', '*', '/', '==', '!=', '<', '<=', '>', '>=', '|>', 'and', 'or'),
    assignmentOperator: $ => choice('=', '+=', '-=', '*=', '/='),

    paramList: $ => optional(seq($.param, repeat(seq(',', $.param)))),
    param: $ => seq($.identifier, ':', $.type),
    argList: $ => optional(seq($.arg, repeat(seq(',', $.arg)))),
    arg: $ => choice($.expression, seq($.identifier, '=', choice($.expression, seq('*', $.paramKeyword)))),

    paramKeyword: $ => 'pipe',
  },
});
