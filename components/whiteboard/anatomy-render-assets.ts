import { skeletonImage } from "./skeleton-render-assets"
import { muscularImage } from "./atlas-muscular-asset"
import { nervousImage } from "./atlas-nervous-asset"
import { digestiveImage } from "./atlas-digestive-asset"
import { respiratoryImage } from "./atlas-respiratory-asset"
import { circulatoryImage } from "./atlas-circulatory-asset"
export const anatomyRenderAssets:Record<number,string>={1:skeletonImage,2:muscularImage,4:nervousImage,8:digestiveImage,16:respiratoryImage,32:circulatoryImage}
