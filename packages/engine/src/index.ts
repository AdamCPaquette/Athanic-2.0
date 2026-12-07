export { modelCeilingUsd, parseCommands, runWithOpenRouter } from "./agent/openrouter.ts";
export {
  type AgentResult,
  type AgentRunner,
  type AgentTask,
  DEFAULT_DESIGN_MODEL,
  runWithClaudeCli,
} from "./agent/runner.ts";
export { type BuildOutput, buildEmail } from "./build.ts";
// Store catalogue, product recommendation and the product-fact check.
export {
  type Catalog,
  type CatalogImage,
  type CatalogProduct,
  type CatalogVariant,
  formatMoney,
  priceRange,
  readCatalog,
  writeCatalog,
} from "./catalog/catalog.ts";
export {
  type Candidate,
  DEFAULT_RECOMMEND_MODEL,
  narrowCatalog,
  type RecommendedProduct,
  type RecommendRequest,
  type RecommendResult,
  recommendProducts,
} from "./catalog/recommend.ts";
export {
  type CatalogRequest,
  DEFAULT_MAX_PRODUCTS,
  fetchCatalog,
  findStore,
  NotAShopifyStore,
  StoreRefused,
} from "./catalog/shopify.ts";
export { checkClients } from "./check/clients/index.ts";
export { type NamesRequest, readProductNames } from "./check/fact-names.ts";
export {
  type ClaimKind,
  checkFacts,
  emailText,
  type FactClaim,
  type FactReport,
  type FactRequest,
} from "./check/facts.ts";
export { type CheckReport, checkEmail, type Finding } from "./check/index.ts";
export {
  type CompileResult,
  compileEmail,
  type Medium,
  previewPersonalisation,
} from "./compile/index.ts";
export {
  buildLibrary,
  type DesignMode,
  type DesignRequest,
  type DesignResult,
  designEmail,
  designerSystemPrompt,
  ImagesUnavailable,
  type LibraryRequest,
  type ReviewRequest,
  reviewDraft,
  runnerFor,
  seatModels,
  verdictFrom,
} from "./design/design.ts";
export type { DesignEvent, DesignProgress, ProgressListener } from "./design/progress.ts";
export {
  generatedImagesIn,
  type ImageDefects,
  type InspectRequest,
  inspectImages,
} from "./images/inspect-image.ts";
export {
  generateImage,
  type ImageRequest,
  type ImageResult,
  type Imagery,
  ImagesNotAllowed,
} from "./images/openai.ts";
export { type GrabbedPage, grabPage } from "./intake/grab.ts";
export {
  type BrandKitRequest,
  type BrandKitResult,
  buildBrandKit,
  IntakeRejected,
} from "./intake/kit.ts";
export { assertPublicUrl, BlockedUrlError, isPublicAddress } from "./intake/public-url.ts";
export { assembleEmail, type EmailSpec, listSections } from "./library/assemble.ts";
export { launchBrowser } from "./render/browser.ts";
export { captureFull, renderEmail, type ViewportRender } from "./render/screenshot.ts";
export { sliceIntoTiles, writeOverview } from "./render/tiles.ts";
export { readSpend, recordSpend, type SpendEntry, totalBilledUsd } from "./spend.ts";
export {
  type FileFillRequest,
  type FilledZone,
  type Focus,
  fillEmptyZones,
  fillZoneByGenerating,
  fillZoneFromFile,
  fitToZone,
  type GeneratedFillRequest,
  type ImageGenerator,
  ZoneFillRejected,
} from "./zones/fill.ts";
export { readZones, ZONES_FILE, type Zone, type ZoneFill } from "./zones/manifest.ts";
