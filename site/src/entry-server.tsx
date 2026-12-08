import { renderToString } from 'react-dom/server'
import V2 from './v2'

export { faqs, projects, services, steps } from './App'

export function render() {
  return renderToString(<V2 />)
}
