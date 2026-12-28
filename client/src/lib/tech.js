import {
  siC, siCloudflare, siCloudinary, siCss, siDocker, siExpress, siFirebase, siGit, siGithub, siHtml5, siJavascript, siJira, siJsonwebtokens, siMongodb, siMongoose, siMysql,
  siNestjs, siNextdotjs, siNodedotjs, siPostgresql, siPostman, siPrisma, siReact, siSvelte, siSwagger, siTailwindcss, siTypescript,
} from 'simple-icons'

export const TECH = [
  ['Front end', [siReact, siNextdotjs, siTypescript, siJavascript, siTailwindcss, siSvelte, siHtml5, siCss]],
  ['Back end and data', [siNodedotjs, siExpress, siNestjs, siMongodb, siMongoose, siPostgresql, siPrisma, siMysql, siJsonwebtokens, siSwagger]],
  ['Everything else', [siDocker, siCloudflare, siGit, siGithub, siPostman, siJira, siFirebase, siCloudinary, siC]],
]
export const NAMES = { 'JSON Web Tokens': 'JWT' }

/** The same tools, sorted by the layer of the stack they work in. */
export const BY_LAYER = {
  screen: [siReact, siNextdotjs, siTypescript, siJavascript, siTailwindcss, siSvelte, siHtml5, siCss],
  api: [siNodedotjs, siExpress, siNestjs, siJsonwebtokens, siSwagger, siPostman],
  data: [siMongodb, siMongoose, siPostgresql, siPrisma, siMysql],
}
export const AROUND = [siDocker, siCloudflare, siGit, siGithub, siJira, siFirebase, siCloudinary, siC]
