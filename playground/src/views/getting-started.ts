import { clear, el } from '../ui'
import { frameworkSupport } from '../framework-support'
import './getting-started.css'

const en = {
  title: 'Getting started',
  intro: 'Bring umstack into your application, explore the component APIs, and give your coding agent the same source-backed guidance.',
  back: 'Back to components',
  workspace: '01 / Run the playground',
  workspaceBody: 'Use the Node.js engine and pnpm version specified in the root package.json. Run these commands from the repository root, then open http://localhost:3000. Building first supplies the package exports used by the demos.',
  choose: '02 / Choose your adapter',
  chooseBody: 'Use the package for your application’s framework. Check that adapter’s exported props and component guide; a catalog entry or a demo in another framework does not guarantee identical behavior.',
  framework: 'Application',
  package: 'Package',
  requirements: 'Supported framework versions',
  noFramework: 'No framework required',
  supportPolicy: 'These are current stable minimums. Caret ranges accept later minor and patch releases in the same major. Keep React and React DOM, and all Angular packages, on matching releases.',
  vanilla: 'Vanilla HTML / JavaScript',
  install: 'Install in an application',
  installBody: 'The following registry commands apply once the packages have been published to a registry you use. Install one adapter and its framework peer dependencies; the examples below show Web Components and Remix.',
  local: 'Use a local build before publication',
  localBody: 'After building the workspace, pack core and the chosen adapter into a real output directory. In the consuming project, install both matching tarballs. This example uses Web Components; substitute the adapter you need.',
  localPack: 'From the umstack repository',
  localInstall: 'From your application',
  web: 'Web Components',
  webBody: 'In a browser entry processed by your bundler, import the package to register the um-* elements and load their shared CSS. Add the markup to your page.',
  remix: 'Remix 3',
  remixBody: 'Use @umstack/remix with its declared @remix-run/component peer version and set jsxImportSource to that runtime. Read the selected component’s declarations and package guide before wiring its props and lifecycle. Remix uses its own rendering model; do not import React or use React hooks in Remix examples.',
  styles: '03 / Set styles and theme',
  stylesBody: 'Load shared CSS once at your application entry. The Web Components root import already does this. Theme attributes can be set on the document root or a containing element. Override --um-* properties in your own stylesheet after the shared styles.',
  agents: '04 / Give your agent library context',
  agentsBody: 'The @umstack/mcp package is a read-only MCP server containing exports, source, setup guides, and portable skills. It explains the library; it does not install components or modify your project.',
  mcp: 'Connect a local MCP build',
  mcpBody: 'Build from the repository root, then configure your MCP client to launch node with the absolute path to packages/mcp/dist/index.js. Replace the example path below with your checkout path. Clients that use mcpServers can use this configuration.',
  tools: 'Ask the agent to run get_setup for your framework, use list_components to find a component, then get_component with that same framework. Use list_guides and get_guide for deeper contracts. Keep the server snapshot aligned with the library version your application uses.',
  skills: 'Install the consumer skills',
  skillsBody: 'Copy the complete skill folders from the checkout into the consuming project. These instructions target project-local skill discovery. Review existing folders before copying; refresh them when you update the library.',
  skillSource: 'Replace /absolute/path/to/umstack with the checkout path. Run one of these blocks from your application.',
  skillsPacked: 'If you installed @umstack/mcp from a matching tarball or published release, the same folders are under node_modules/@umstack/mcp/dist/skills/. Skills also work without MCP by inspecting your installed exports and declarations.',
  cli: '05 / Copy a starter with the CLI',
  cliBody: 'The @umstack/cli package exposes the library executable. Its current registry contains only counter and toggle Remix starters. It copies files, skips existing files, and prints peer dependencies for you to install.',
  cliCommands: 'Build the CLI from the repository root. Run its executable from the application so the output path resolves there.',
  next: 'Next: open a component, compare its props with your adapter, then try the live demo. Preview width constrains the example container; resize the browser too when checking responsive behavior.',
} as const

const uk: Record<keyof typeof en, string> = {
  title: 'Початок роботи',
  intro: 'Додайте umstack до застосунку, досліджуйте API компонентів і надайте своєму агенту рекомендації на основі вихідного коду.',
  back: 'До компонентів',
  workspace: '01 / Запустіть майданчик',
  workspaceBody: 'Використовуйте версії Node.js та pnpm, зазначені в кореневому package.json. Виконайте команди в корені репозиторію та відкрийте http://localhost:3000. Попередня збірка створює експорти пакетів, потрібні для демо.',
  choose: '02 / Виберіть адаптер',
  chooseBody: 'Використовуйте пакет для фреймворку вашого застосунку. Перевіряйте експортовані властивості та документацію саме цього адаптера: запис каталогу чи демо іншого фреймворку не гарантує однакову поведінку.',
  framework: 'Застосунок',
  package: 'Пакет',
  requirements: 'Підтримувані версії фреймворку',
  noFramework: 'Фреймворк не потрібен',
  supportPolicy: 'Це мінімальні поточні стабільні версії. Діапазони з ^ допускають новіші мінорні версії та виправлення в межах тієї самої основної версії. Версії React і React DOM, а також усіх пакетів Angular, мають збігатися.',
  vanilla: 'Звичайний HTML / JavaScript',
  install: 'Установіть у застосунок',
  installBody: 'Наведені команди реєстру працюють після публікації пакетів у доступному вам реєстрі. Установіть один адаптер і залежності його фреймворку; нижче наведено приклади для Web Components і Remix.',
  local: 'Локальна збірка до публікації',
  localBody: 'Після збірки робочого простору запакуйте core і вибраний адаптер у створений каталог. У застосунку встановіть обидва архіви однакової версії. Приклад використовує Web Components; за потреби замініть адаптер.',
  localPack: 'У репозиторії umstack',
  localInstall: 'У вашому застосунку',
  web: 'Web Components',
  webBody: 'У клієнтському файлі входу, який обробляє збирач, імпортуйте пакет: він реєструє елементи um-* і завантажує спільний CSS. Додайте розмітку до сторінки.',
  remix: 'Remix 3',
  remixBody: 'Використовуйте @umstack/remix із версією @remix-run/component, зазначеною в його peer-залежностях, і налаштуйте jsxImportSource для цього середовища. Перед підключенням властивостей і життєвого циклу прочитайте декларації компонента та інструкції пакета. Remix має власну модель рендерингу; не імпортуйте React і не використовуйте React-хуки в прикладах Remix.',
  styles: '03 / Налаштуйте стилі й тему',
  stylesBody: 'Завантажте спільний CSS один раз у файлі входу застосунку. Кореневий імпорт Web Components уже робить це. Атрибут теми можна задати кореню документа або контейнеру. Перевизначайте властивості --um-* у власних стилях після спільних.',
  agents: '04 / Надайте агенту контекст бібліотеки',
  agentsBody: 'Пакет @umstack/mcp містить MCP-сервер лише для читання з експортами, вихідним кодом, інструкціями та навичками. Він пояснює бібліотеку, але не встановлює компоненти й не змінює ваш проєкт.',
  mcp: 'Підключіть локальну збірку MCP',
  mcpBody: 'Зберіть пакет у корені репозиторію. Налаштуйте MCP-клієнт на запуск node з абсолютним шляхом до packages/mcp/dist/index.js. Замініть шлях у прикладі шляхом до вашого репозиторію. Клієнти, що підтримують mcpServers, можуть використати цю конфігурацію.',
  tools: 'Попросіть агента викликати get_setup для вашого фреймворку, знайти компонент через list_components, а потім викликати get_component для того самого фреймворку. Для детальних контрактів використовуйте list_guides і get_guide. Версія даних сервера має відповідати версії бібліотеки у вашому застосунку.',
  skills: 'Установіть навички для агента',
  skillsBody: 'Скопіюйте повні каталоги навичок із репозиторію до застосунку. Ці інструкції налаштовують навички на рівні проєкту. Перед копіюванням перевірте наявні каталоги; оновлюйте їх разом із бібліотекою.',
  skillSource: 'Замініть /absolute/path/to/umstack шляхом до репозиторію. Виконайте один із блоків у вашому застосунку.',
  skillsPacked: 'Якщо @umstack/mcp установлено з архіву відповідної версії чи опублікованого пакета, ті самі каталоги розташовані в node_modules/@umstack/mcp/dist/skills/. Навички працюють і без MCP, перевіряючи встановлені експорти та декларації.',
  cli: '05 / Скопіюйте початковий компонент через CLI',
  cliBody: 'Пакет @umstack/cli надає команду library. Зараз реєстр містить лише початкові компоненти counter і toggle для Remix. Команда копіює файли, пропускає наявні та виводить залежності для встановлення.',
  cliCommands: 'Зберіть CLI в корені репозиторію. Запускайте виконуваний файл із застосунку, щоб шлях результату визначався відносно нього.',
  next: 'Далі відкрийте компонент, звірте його властивості з адаптером і спробуйте інтерактивне демо. Ширина демо обмежує контейнер прикладу; для перевірки адаптивності змінюйте також розмір браузера.',
}

function messages() {
  return document.documentElement.lang.startsWith('uk') ? uk : en
}

export function gettingStartedLabel(): string {
  return messages().title
}

function paragraph(text: string): HTMLElement {
  return el('p', null, text)
}

function code(text: string): HTMLElement {
  return el('pre', { tabindex: '0' }, el('code', null, text))
}

function section(title: string, ...children: HTMLElement[]): HTMLElement {
  return el('section', null, el('h2', null, title), ...children)
}

function details(title: string, ...children: HTMLElement[]): HTMLElement {
  return el('details', null, el('summary', null, title), ...children)
}

export function renderGettingStarted(container: HTMLElement): void {
  clear(container)
  const t = messages()
  const adapters = [
    [t.vanilla, '@umstack/web'], ['Remix 3', '@umstack/remix'],
    ['React', '@umstack/react'], ['Vue', '@umstack/vue'],
    ['Svelte', '@umstack/svelte'], ['Solid', '@umstack/solid'], ['Angular', '@umstack/angular'],
  ] as const
  container.append(el('article', { className: 'getting-started' },
    el('header', null,
      el('a', { href: '#', className: 'getting-started-link' }, t.back),
      el('h1', null, t.title), paragraph(t.intro)),
    section(t.workspace, paragraph(t.workspaceBody), code('pnpm install\npnpm build\npnpm dev')),
    section(t.choose, paragraph(t.chooseBody),
      el('div', { className: 'getting-started__table' },
        el('table', null,
          el('thead', null, el('tr', null, el('th', { scope: 'col' }, t.framework), el('th', { scope: 'col' }, t.package), el('th', { scope: 'col' }, t.requirements))),
          el('tbody', null, ...adapters.map(([framework, name]) =>
            el('tr', null, el('th', { scope: 'row' }, framework), el('td', null, el('code', null, name)),
              el('td', null, el('code', null, frameworkSupport.get(name) ?? t.noFramework))))))),
      paragraph(t.supportPolicy),
      el('h3', null, t.install), paragraph(t.installBody),
      code('pnpm add @umstack/core @umstack/web\n# Remix 3\npnpm add @umstack/core @umstack/remix @remix-run/component'),
      details(t.local, paragraph(t.localBody), paragraph(t.localPack),
        code('mkdir -p /absolute/output/packages\npnpm --filter @umstack/core pack --pack-destination /absolute/output/packages\npnpm --filter @umstack/web pack --pack-destination /absolute/output/packages'),
        paragraph(t.localInstall), code('pnpm add /absolute/output/packages/umstack-core-0.1.0.tgz /absolute/output/packages/umstack-web-0.1.0.tgz')),
      details(t.web, paragraph(t.webBody), code(`import '@umstack/web'`),
        code('<um-button color="primary">Save</um-button>')),
      details(t.remix, paragraph(t.remixBody))),
    section(t.styles, paragraph(t.stylesBody), code(`import '@umstack/core/css'

document.documentElement.dataset.theme = 'dark'
// Use 'light' to switch back.`), code(':root {\n  --um-primary: #2563eb;\n  --um-primary-foreground: #fff;\n}')),
    section(t.agents, paragraph(t.agentsBody),
      el('h3', null, t.mcp), paragraph(t.mcpBody), code('pnpm --filter @umstack/mcp build'),
      code(JSON.stringify({ mcpServers: { umstack: { command: 'node', args: ['/absolute/path/to/umstack/packages/mcp/dist/index.js'] } } }, null, 2)),
      paragraph(t.tools),
      details(t.skills, paragraph(t.skillsBody), paragraph(t.skillSource),
        el('h3', null, 'Codex'), code('mkdir -p .agents/skills\ncp -R /absolute/path/to/umstack/skills/umstack-components .agents/skills/\ncp -R /absolute/path/to/umstack/skills/umstack-remix .agents/skills/'),
        el('h3', null, 'Claude Code'), code('mkdir -p .claude/skills\ncp -R /absolute/path/to/umstack/skills/umstack-components .claude/skills/\ncp -R /absolute/path/to/umstack/skills/umstack-remix .claude/skills/'), paragraph(t.skillsPacked))),
    section(t.cli, paragraph(t.cliBody), paragraph(t.cliCommands), code('pnpm --filter @umstack/cli build'),
      code('node /absolute/path/to/umstack/packages/cli/dist/index.js list\nnode /absolute/path/to/umstack/packages/cli/dist/index.js add counter toggle -o src/components')),
    el('footer', null, paragraph(t.next), el('a', { href: '#', className: 'getting-started-link' }, t.back)),
  ))
}
