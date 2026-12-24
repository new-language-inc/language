# Language specification

This document is intended to capture the language specification once decisions are made.

## Grammar draft (ISO EBNF)

program ::= { statement | comment }  

comment ::= "//" ? comment content ?
            | '"""' ? comment content ? '"""'

statement ::= expressionStatement  
            | compoundStatement  
            | ifStatement
            | returnStatement
            | declStatement

compoundStatement ::= '{' { statement } '}'  

expressionStatement ::= expression ";"  

ifStatement ::= "if" "(" expression ")" compoundStatement { "elif" "(" expression ")" compoundStatement } [ "else" compoundStatement ]
returnStatement ::= "return" expression ";"  
declStatement ::= funcDecl  
            | varDecl  

funcDecl ::= "func" identifier "(" paramList ")" "->" type compoundStatement  
varDecl ::= type identifier "=" value ";"

expression ::= assignmentExpr
            | binaryExpr
            | callExpr
            | intExpr
            | floatExpr
            | stringExpr
            | boolExpr
            | noneExpr
            | pipeExpr

assignmentExpr ::= identifier "=" value ";"  
binaryExpr ::= expression operator expression  
callExpr ::= identifier "(" argList ")"  
intExpr ::=
floatExpr ::=
stringExpr ::= "\"" ? string content ? "\""  
boolExpr ::= "true" | "false"  
noneExpr ::= "none"  

identifier ::= ? name ?  
type ::= "int"  
            | "float"
            | "string"
            | "bool"  

operations ::= "+"
            | "-"
            | "+="
            | "-="
            | "/"

pipeExpr ::= expression "|>" expression  

paramList ::= param { "," param }  
param ::= (type identifier)  

argList ::= arg { "," arg }  
arg ::= expression | (identifier "=" expression)

paramKeyword ::= "pipe"  

The syntax is somewhere between C and python with a few extras.

```Language
dynamic my_dynamic_var = "42";
// The language infers type and initialises a string.  

int my_int = 1;

my_int += my_dynamic_var;   // RuntimeError: cannot add a string to an integer.

func my_funct(int my_int, dynamic my_unknown) -> int {
    if IsDigits(my_unknown) {
        return my_int + my_unknown;
    }
    else {
        return my_int;
    }
}

```

### Pipe operator  

The pipe ('|>') allows passing of the result of the expression on the left to the expression on the right.
For example:

```Language
func my_addition_func(int integer, int another_int) -> int {
    return integer + another_int;
}
int x;
x = (5 * 20) |> my_addition_func(integer = *pipe, another_int = 9);

// x = 109
```

"*pipe" can be used to specify which argument is substituted for by the result on the left of the pipe operator.  
"*" can be used in function calls, arguments, and potentially other places like an escape sequence to allow usage of keywords.

## Lexical structure

- Comment syntax: // for single line, """for docstring""".  
- String literals use double quotes. The supported escape sequences are `\"`, `\\`, `\n`, `\r`, and `\t`.

## Literals and identifiers

- Numbers are not accepted at the start of identifiers (e.g. function 5_loops) but are allowed in the middle or end.  

## Types and values

Basic types are be:
[string, int, float, bool, none]
The language is strongly and hybridly typed.  
This means:

- Type conversion will be explicit (e.g. using builtins such as int()).  
- It will allow static typing but use dynamic as a fallback.  
- Variables will be initialised as so:  
'''
dynamic my_var = ...
int my_var = ...
'''
    This can formally be called inferred strong typing via a dynamic initialiser - it functions similar to TypeVar in python:
    when you write dynamic my_var, you tell the parser to replace 'dynamic' with whatever type it infers from the value.

## Errors

Errors cause the program running to end, with a stack traceback.  
