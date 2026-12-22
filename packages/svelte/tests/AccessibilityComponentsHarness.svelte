<script lang="ts">
  import Alert from '../src/Alert.svelte'
  import Button from '../src/Button.svelte'
  import Chip from '../src/Chip.svelte'
  import Drawer from '../src/Drawer.svelte'
  import Modal from '../src/Modal.svelte'
  import Radio from '../src/Radio.svelte'
  import RadioGroup from '../src/RadioGroup.svelte'
  import Snippet from '../src/Snippet.svelte'
  import Tab from '../src/Tab.svelte'
  import TabList from '../src/TabList.svelte'
  import TabPanel from '../src/TabPanel.svelte'
  import Tabs from '../src/Tabs.svelte'
  import Toast from '../src/Toast.svelte'
  import Upload from '../src/Upload.svelte'
</script>

<form>
  <Tabs>
    <TabList ariaLabel="Sections">
      <Tab tabId="one" selected>One</Tab>
      <Tab tabId="two">Two</Tab>
    </TabList>
    <TabPanel tabId="one">Panel one</TabPanel>
    <TabPanel tabId="two" hidden>Panel two</TabPanel>
  </Tabs>

  <Toast closeable duration={3000}>
    {#snippet icon()}<span>!</span>{/snippet}
    Saved
  </Toast>

  <Button loading>Saving</Button>

  <RadioGroup aria-label="Plan" orientation="horizontal" required disabled>
    <Radio value="free">Free</Radio>
  </RadioGroup>

  <Alert dismissible title="Notice">
    {#snippet icon()}<span>i</span>{/snippet}
    Details
  </Alert>

  <Chip variant="dot" closeable>Tag</Chip>
  <Snippet>pnpm test</Snippet>
  <Upload label="Resume" />
  <Modal aria-label="Dialog">Body</Modal>
  <Drawer aria-label="Panel">Body</Drawer>
</form>
