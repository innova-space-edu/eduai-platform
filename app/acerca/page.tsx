import type { Metadata } from "next"
import GuideFrame from "@/components/platform-guide/GuideFrame"
import GuideCatalog from "@/components/platform-guide/GuideCatalog"

export const metadata: Metadata = {title:"Acerca de EduAI Platform | Guía visual",description:"Descubre cada agente, herramienta y espacio de EduAI con funciones, ilustraciones, ejemplos y recorridos paso a paso."}
export default function PlatformGuidePage(){
 return <GuideFrame><GuideCatalog/></GuideFrame>
}
