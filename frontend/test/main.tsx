/// <reference types="vite/client" />
import { createRoot } from 'react-dom/client'
import { Button, Dialog, Field, Navigation, Tabs } from '@dre-infra/house-theme'
import '@dre-infra/house-theme/style.css'

const links = [
  { label: 'Home', href: '#home', current: true },
  { label: 'Info', href: '#info' },
]
createRoot(document.getElementById('root')!).render(
  <>
    <Button disabled>Save</Button>
    <Field label="Name" hint="Use a nickname" />
    <Dialog trigger="Edit" title="Profile" description="Update your profile">
      <Field label="Nickname" error="Required" />
    </Dialog>
    <Tabs
      label="View"
      items={[
        { value: 'one', label: 'First', content: 'One' },
        { value: 'two', label: 'Second', content: 'Two' },
      ]}
    />
    <Navigation label="Sections" links={links} />
    <Navigation label="More" links={links} sidebar />
  </>,
)
