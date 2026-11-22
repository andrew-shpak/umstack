<script lang="ts">
  import { useReducedMotion } from '../src/media-query.js'

  const reduced = useReducedMotion()
</script>

<output>{String($reduced)}</output>
