# Avatar, AvatarGroup, and User

Web and Remix share image request tracking, Unicode initials, and avatar group overflow behavior. User composes the same avatar implementation, so image recovery also works inside user identities. Import these components from the package root or the `/avatar` and `/user` entry points; import `@umstack/web` to register the custom elements.

## Images and fallbacks

Avatars show fallback content while an image loads or after it fails. Replacing `src` starts a new request, and a successful image hides the fallback. Removing the source restores the fallback. Appearance updates preserve the current image node and request. Reconnects detect cached results without reporting an old request when the source changed while disconnected.

Fallback priority is explicit custom content, the first two initials from `name`, a custom icon, then a default person icon. Initials preserve complete Unicode graphemes and split names at whitespace, hyphens, periods, and underscores.

The avatar exposes one image role, named by `alt`, `name`, or “Avatar”. Empty `alt` or `decorative` hides it from assistive technology. `focusable` adds a keyboard tab stop to a nondecorative, enabled avatar. `disabled` removes that tab stop and applies the disabled appearance. Root mixins are supported in Remix.

```html
<um-avatar name="Ada Lovelace" src="/portrait.png" color="primary"></um-avatar>
<um-avatar name="Guest"><strong slot="fallback">Guest</strong></um-avatar>
<um-avatar alt="Team emblem"><svg slot="icon" viewBox="0 0 24 24">...</svg></um-avatar>
```

Web accepts `src`, `name`, `alt`, `color`, `size`, `radius`, `bordered`, `disabled`, `focusable`, `decorative`, `disable-animation`, and a text `fallback` attribute. The `fallback` and `icon` slots accept custom content. `um-load` and `um-error` bubble once for the current request's result.

Remix accepts the same camelCase properties, plus `fallback`/`icon` as JSX, `onLoad`, `onError`, `class`, and `mix`. Appearance values can be supplied in `setup` or as current props; current props take precedence.

## User content

```html
<um-user name="Ada Lovelace" avatar-src="/portrait.png" avatar-color="primary" focusable>
  <a slot="description" href="/people/ada">View profile</a>
  <span>Online</span>
</um-user>
```

`name` and `description` attributes provide plain text. Named `name`, `description`, and `avatar` slots take precedence and preserve their nodes, handlers, and focused controls across updates and reconnects. Unslotted content follows the identity body. Slots can be added, removed, or reassigned after mounting.

The built-in avatar defaults to `sm`, derives its initials from the visible name, and is decorative because the identity text already names the person. `avatar-name` overrides the initials source. Set `avatar-alt` when the image carries distinct information. The remaining avatar attributes are `avatar-src`, `avatar-color`, `avatar-size`, `avatar-radius`, and `avatar-fallback`. A custom avatar slot replaces the built-in view and controls its own accessibility semantics. Image events are `um-avatar-load` and `um-avatar-error`.

`focusable` adds a tab stop to the User container. `disabled` removes that container tab stop and dims the built-in avatar; it does not disable caller-provided links or actions.

```tsx
import { Avatar, AvatarGroup, User } from '@umstack/remix'
import type { Handle } from '@remix-run/component'

export function Team(handle: Handle) {
  return () => (
    <div>
      <User name={<strong>Ada Lovelace</strong>} avatarName="Ada Lovelace"
        description={<a href="/people/ada">View profile</a>}
        avatarProps={{ src: '/portrait.png', color: 'primary' }} />
      <AvatarGroup max={2} label="Project team">
        <Avatar name="Ada Lovelace" />
        <Avatar name="Grace Hopper" />
        <Avatar name="Katherine Johnson" />
      </AvatarGroup>
    </div>
  )
}
```

Remix User accepts rich `name` and `description`, a custom `avatar`, additional `children`, `mix`, and `avatarProps` for the complete Avatar props surface. The existing `avatarSrc`, `avatarName`, `avatarAlt`, and appearance `setup` options are also supported. Supply `avatarName` when a rich name needs initials.

## Avatar groups

`max` limits visible avatars without unmounting their content. Omit it to show all; zero hides every member and shows the count. Negative limits clamp to zero, fractional limits round down, and nonfinite limits show all members. `total`, when provided, is the explicit number of additional people shown by the count, rather than the total group size. Otherwise the count is the number hidden by `max`.

Groups expose a `group` role and a `label` (default “Avatars”). Hidden members leave both the layout and accessibility tree. The count has an accessible name such as “2 more users”; Remix also accepts `countLabel(count)` for localization. `grid` uses three columns instead of overlap. The overlapping layout respects text direction. Dynamic members, limit changes, and reconnects preserve avatar nodes.

```html
<um-avatar-group max="2" label="Project team">
  <um-avatar name="Ada"></um-avatar>
  <um-avatar name="Grace"></um-avatar>
  <um-avatar name="Katherine"></um-avatar>
</um-avatar-group>
```

The shared behavior is integrated with Web and Remix. Remaining parity work includes the other adapters, group-wide appearance inheritance, custom count rendering, and additional slot styling controls. This checkpoint does not claim complete HeroUI parity.
