module.exports = grammar({
  name: 'language',

  extras: $ => [/\s/],

  rules: {
    program: $ => repeat(choice($.statement, $.comment)),

    comment: $ => choice(
      seq('//', optional(/[^\n]*/)),
      seq('"""', optional(/[^\n]*/), '"""'),
    ),

    statement: $ => choice(
      $.expressionStatement,
      $.compoundStatement,
      $.ifStatement,
      $.returnStatement,
      $.declStatement,
    ),

    compoundStatement: $ => seq('{', repeat($.statement), '}'),
    expressionStatement: $ => seq($.expression, ';'),

    ifStatement: $ => seq(
      'if', '(', $.expression, ')', $.compoundStatement,
      repeat(seq('elif', '(', $.expression, ')', $.compoundStatement)),
      optional(seq('else', $.compoundStatement)),
    ),

    returnStatement: $ => seq('return', $.expression, ';'),
    declStatement: $ => choice($.funcDecl, $.varDecl),

    funcDecl: $ => seq(
      'func', $.identifier, '(', $.paramList, ')', '->', $.type,
      $.compoundStatement,
    ),
    varDecl: $ => seq($.type, $.identifier, '=', $.value, ';'),

    expression: $ => choice(
      $.assignmentExpr,
      $.binaryExpr,
      $.callExpr,
      $.intExpr,
      $.floatExpr,
      $.stringExpr,
      $.boolExpr,
      $.noneExpr,
      $.pipeExpr,
    ),

    assignmentExpr: $ => seq($.identifier, '=', $.value, ';'),
    binaryExpr: $ => prec.left(2, seq($.expression, $.operations, $.expression)),
    callExpr: $ => seq($.identifier, '(', $.argList, ')'),
    intExpr: $ => seq(/\d+/),
    floatExpr: $ => seq(/\d+\.\d*/),
    stringExpr: $ => seq('"', optional(/[^\"]*/), '"'),
    boolExpr: $ => choice('true', 'false'),
    noneExpr: $ => 'none',

    identifier: $ => /[A-Za-z_][A-Za-z0-9_]*/,
    type: $ => choice('int', 'float', 'string', 'bool'),

    operations: $ => choice('+', '-', '+=', '-=', '/'),
    pipeExpr: $ => prec.left(1, seq($.expression, '|>', $.expression)),

    paramList: $ => seq($.param, repeat(seq(',', $.param))),
    param: $ => seq($.type, $.identifier),
    argList: $ => seq($.arg, repeat(seq(',', $.arg))),
    arg: $ => choice($.expression, seq($.identifier, '=', $.expression)),

    paramKeyword: $ => 'pipe',

    value: $ => /[A-Za-z0-9_.]*/
  },
});
