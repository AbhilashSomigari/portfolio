import { Hero } from '@/components/home/Hero'
import { Work } from '@/components/home/Work'
import { Experience } from '@/components/home/Experience'
import { About, Contact, MoreProjects, Research, Skills } from '@/components/home/Sections'

export default function HomePage() {
  return (
    <>
      <Hero />
      <Work />
      <Experience />
      <Research />
      <MoreProjects />
      <Skills />
      <About />
      <Contact />
    </>
  )
}
