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
      $.parensExpr
    ),

    unaryExpr: $ => prec(6, seq(choice('-', '!'), $.expression)),
    parensExpr: $ => prec(7, seq('(', $.expression, ')')),
    binaryExpr: $ => choice(
      prec.left(1, seq($.expression, choice('or', '|>'), $.expression)),
      prec.left(2, seq($.expression, 'and', $.expression)),
      prec.left(3, seq($.expression, choice('==', '!=', '<', '<=', '>', '>='), $.expression)),
      prec.left(4, seq($.expression, choice('+', '-'), $.expression)),
      prec.left(5, seq($.expression, choice('*', '/'), $.expression))
    ),
    callExpr: $ => seq($.identifier, '(', $.argList, ')'),
    intExpr: $ => seq(/\d+/),
    floatExpr: $ => seq(/\d+\.\d+/),
    stringExpr: $ => token(/"(?:[^"\\\r\n]|\\["\\nrt])*"/),
    boolExpr: $ => choice('true', 'false'),
    noneExpr: $ => 'none',

    identifier: $ => /[A-Za-z_][A-Za-z0-9_]*/,
    type: $ => choice('int', 'float', 'string', 'bool', 'none', 'dynamic'),

    assignmentOperator: $ => choice('=', '+=', '-=', '*=', '/='),

    paramList: $ => optional(seq($.param, repeat(seq(',', $.param)))),
    param: $ => seq($.identifier, ':', $.type),
    argList: $ => optional(seq($.arg, repeat(seq(',', $.arg)))),
    arg: $ => choice($.expression, seq($.identifier, '=', choice($.expression, seq('*', $.paramKeyword)))),

    paramKeyword: $ => 'pipe',
  },
});
