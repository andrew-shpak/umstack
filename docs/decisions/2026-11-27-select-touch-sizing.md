# Preserve touch sizing in native Select

Place native Select's coarse-pointer rule after its base `font: inherit`
declaration in the shared component layer. The `font` shorthand sets
`font-size` too. Placing it first lets the coarse-pointer rule enforce the
16px minimum text size and 2.75rem minimum control height across adapters
that use `.select-native`.

Workspace build, type checking, and unit tests cover the shared stylesheet
and its consumers. Touch-device rendering was outside this verification.
