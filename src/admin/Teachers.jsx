import PageHeader from './components/PageHeader'
import CrudSection from './components/CrudSection'
import { teachersConfig } from './entityConfigs.jsx'

export default function Teachers() {
  return (
    <div>
      <PageHeader
        title="Teachers"
        description="Manage your teaching staff. Active teachers appear on the website and can be scheduled and booked."
      />
      <CrudSection {...teachersConfig} addLabel="Add teacher" />
    </div>
  )
}
