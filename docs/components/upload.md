# Upload

Available from `@umstack/remix/upload`, `@umstack/web/upload`, and the main package exports. Import `@umstack/web` to register custom elements. Styles are available at `@umstack/core/css/upload`.

## Remix

```tsx
import { Upload } from '@umstack/remix'

<Upload name="attachments" label="Attachments" description="Choose up to five documents"
  accept=".pdf,text/plain" multiple maxFiles={5} maxSize={10485760} required
  onFilesChange={files => console.log(files)}
  onFilesRejected={rejected => console.log(rejected)} />
```

`accept`, `multiple`, `maxFiles`, and `maxSize` can be supplied as render props or in `setup`; render props override setup values. Callbacks always use the latest render props. `disabled`, `required`, `name`, `label`, `description`, `errorMessage`, `placeholder`, and `hint` are render props.

The native file input owns selection. Files cannot be supplied as a controlled value. Selecting files adds to the current list in multiple mode and replaces it in single mode. Remove buttons update the selection and return keyboard focus to an adjacent remove button or the file input.

## Web Components

```html
<form>
  <um-upload name="attachments" label="Attachments" accept=".pdf,text/plain"
    multiple max-files="5" max-size="10485760" required></um-upload>
  <button type="submit">Save</button>
  <button type="reset">Clear</button>
</form>
```

Read `.files` for a copy of the selected files. `files-change` bubbles with `{ files: File[] }` after an actual user selection change or removal. `files-rejected` bubbles with `{ rejected: { file: File, reason: 'type' | 'size' | 'count' }[] }`. Both events cross shadow boundaries. Web attributes use kebab case, including `error-message`, `max-size`, and `max-files`.

## Selection, validation, and forms

Acceptance matches comma-separated file extensions, exact MIME types, or MIME wildcards such as `image/*`. Matching ignores case. Size limits are bytes; file count applies to the whole selection. Rejected files never enter the native input. If a single replacement is rejected, the last valid selection remains. Rejection text identifies the first rejected file and its reason.

The input stays intact during selection, prop changes, and Web Component reconnects. `new FormData(form).getAll(name)` returns the selected files. Native `required` and custom errors block submission; disabled inputs are omitted from FormData. Description, hint, size limit, and validation text are associated with the input.

A normal form reset clears files and validation presentation without emitting a user change event. A canceled reset preserves them. Existing files are revalidated if constraints change. Rejection errors clear after a new valid selection, removal, or reset; externally supplied `errorMessage` remains until the application clears it.

The playground's FileUpload demo submits actual selected file names and sizes and provides a native reset button. Browser tests cover FormData, validation, replacement rejection, size/count limits, DataTransfer drops, disabled state, and reconnects. Unit tests cover shared state and Remix/Web lifecycle behavior; jsdom file-transfer shims do not establish browser file serialization.
