# Language specification

This document is intended to capture the language specification once decisions are made.

## Grammar

See grammar.js for a tree-sitter-compatible representation of the grammar.

The syntax is somewhere between C and python with a few extras.

No trailing commas anywhere.

```Language
my_dynamic_var: dynamic = "42";
// The language infers type and initialises a string.  

my_int: int = 5;

my_int += my_dynamic_var;   // RuntimeError: cannot add a string to an integer.

func my_funct(my_int: int, my_unknown: dynamic) -> int {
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
func my_addition_func(integer: int, another_int: int) -> int {
    return integer + another_int;
}
x: int;
x = (5 * 20) |> my_addition_func(integer = *pipe, another_int = 9);

// x = 109
```

"*pipe" can be used to specify which argument is substituted for by the result on the left of the pipe operator.  
"*" can be used in function calls, arguments, and potentially other places like an escape sequence to allow usage of keywords.

### Assignment

Assignment is a statement, not expression. This makes it much easier to code, with minimal drawbacks.
It does mean that chained assignment (e.g. a = b = c) is not possible, but I could not think of a situation where this would be an issue.

### Number (int and float) expressions

Integers must be written with no trailing '.', e.g. '5' or '123'.  
Floats must be written with digits before the '.' and after, e.g. '3.14' or '2.7'.  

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
my_var: dynamic = ...
my_var: int = ...
'''
    This can formally be called inferred strong typing via a dynamic initialiser - it functions similar to TypeVar in python:
    when you write dynamic my_var, you tell the parser to replace 'dynamic' with whatever type it infers from the value.

## Errors

Errors cause the program running to end, with a stack traceback.  
