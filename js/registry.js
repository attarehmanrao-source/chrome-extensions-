/* NEXORA tool registry: available tools (built + tested) and the full spec list
 * shown honestly as "Coming in next update". No tool is ever marked available
 * unless it is built and its tests pass. */
import { meta as qrMeta, mount as mountQR } from './tools/qr-generator.js';
import { passwordGeneratorMeta, passwordStrengthMeta, mountGenerator, mountStrength } from './tools/password.js';
import { wordCounterMeta, charCounterMeta, mountWordCounter, mountCharCounter } from './tools/counters.js';
import { jsonFormatterMeta, jsonValidatorMeta, mountJSONFormatter, mountJSONValidator } from './tools/json-tools.js';
import { base64Meta, urlMeta, mountBase64, mountURL } from './tools/encoders.js';
import { percentageMeta, unitConverterMeta, mountPercentage, mountUnitConverter } from './tools/calculators.js';
import { textFormatterMeta, mountTextFormatter } from './tools/text-formatter.js';
import { colorPickerMeta, gradientMeta, mountColorPicker, mountGradient } from './tools/color-tools.js';
import { notesMeta, mountNotes } from './tools/notes.js';
import { todosMeta, mountTodos } from './tools/todos.js';
import { timeMeta, mountTimeTools } from './tools/time-tools.js';
import { pomodoroMeta, mountPomodoro } from './tools/pomodoro.js';
import { reminderMeta, mountReminders } from './tools/reminders.js';
import { ttsMeta, mountTTS } from './tools/text-to-speech.js';
import { contrastMeta, mountContrast } from './tools/contrast.js';
import { emojiPickerMeta, mountEmojiPicker } from './tools/emoji-picker.js';
import { hashtagMeta, mountHashtags } from './tools/hashtags.js';
import { csvViewerMeta, mountCSVViewer } from './tools/csv-viewer.js';
import { metaTagViewerMeta, mountMetaTagViewer } from './tools/meta-tag-viewer.js';
import { sitemapMeta, mountSitemapFinder } from './tools/sitemap-finder.js';
import { robotsMeta, mountRobotsViewer } from './tools/robots-viewer.js';
import { clipboardMeta, mountClipboard } from './tools/clipboard.js';
import { fontSizeMeta, pageZoomMeta, mountFontSize, mountPageZoom } from './tools/page-controls.js';
import { tabManagerMeta, duplicateCleanerMeta, sessionSaverMeta, mountTabManager, mountDuplicateCleaner, mountSessionSaver } from './tools/tab-tools.js';
import { readingModeMeta, mountReadingMode } from './tools/reading-mode.js';
import { linkExtractorMeta, mountLinkExtractor } from './tools/link-extractor.js';
import { imageDownloaderMeta, mountImageDownloader } from './tools/image-downloader.js';
import { darkModeMeta, mountDarkMode } from './tools/dark-mode.js';
import { flashcardMakerMeta, mountFlashcards } from './tools/flashcards.js';
import { citationGeneratorMeta, mountCitationGenerator } from './tools/citation.js';
import { htmlFormatterMeta, cssFormatterMeta, jsFormatterMeta, mountHTMLFormatter, mountCSSFormatter, mountJSFormatter } from './tools/formatters.js';
import { blockerMeta, mountBlocker } from './tools/blocker.js';
import { tabSleepMeta, mountTabSleep } from './tools/tab-sleep.js';
import { bookmarkMeta, mountBookmarks } from './tools/bookmarks.js';
import { screenshotMeta, mountScreenshot } from './tools/screenshot.js';
import { fontIdentifierMeta, mountFontIdentifier } from './tools/font-identifier.js';
import { hashtagAnalyzerMeta, socialPostPreviewMeta, characterLimitMeta, mountHashtagAnalyzer, mountSocialPostPreview, mountCharacterLimit } from './tools/social-tools.js';
import { dyslexiaMeta, textHighlighterMeta, lineFocusMeta, mountDyslexia, mountHighlighter, mountLineFocus } from './tools/reading-helpers.js';
import { speechToTextMeta, mountSpeechToText } from './tools/speech-to-text.js';
import { dictionaryMeta, pronunciationMeta, mountDictionary, mountPronunciation } from './tools/dictionary.js';
import { invoiceMeta, receiptMeta, signatureMeta, mountInvoice, mountReceipt, mountSignature } from './tools/business.js';
import { salaryMeta, gstMeta, profitMeta, currencyMeta, timeZoneMeta, mountSalary, mountGST, mountProfit, mountCurrency, mountTimeZone } from './tools/finance.js';
import { youtubeTagMeta, youtubeThumbMeta, socialBioMeta, instaCaptionMeta, mountYoutubeTags, mountYoutubeThumb, mountSocialBio, mountInstaCaption } from './tools/social-creator.js';
import { screenRecorderMeta, mountScreenRecorder } from './tools/screen-recorder.js';
import { seoAnalyzerMeta, mountSeoAnalyzer } from './tools/seo-analyzer.js';
import { emiMeta, compoundMeta, discountMeta, splitBillMeta, gradeMeta, gpaMeta, scientificMeta, mountEMI, mountCompound, mountDiscount, mountSplitBill, mountGrade, mountGPA, mountScientific } from './tools/night6-calculators.js';
import { textDiffMeta, markdownPreviewMeta, markdownTableMeta, checksumMeta, shadowMeta, radiusMeta, mountTextDiff, mountMarkdownPreview, mountMarkdownTable, mountChecksum, mountShadow, mountRadius } from './tools/night6-dev.js';
import { contractMeta, websiteWordMeta, pageSizeMeta, techDetectorMeta, mountContract, mountWebsiteWordCounter, mountPageSize, mountTechDetector } from './tools/night6-web.js';

export const SECTIONS = [
  { id: 'dashboard', name: 'Dashboard', icon: 'home' },
  { id: 'productivity', name: 'Productivity', icon: 'bolt' },
  { id: 'pdf', name: 'PDF Master', icon: 'pdf' },
  { id: 'developer', name: 'Developer Toolbox', icon: 'code' },
  { id: 'seo', name: 'SEO Master', icon: 'search' },
  { id: 'social', name: 'Social Toolkit', icon: 'megaphone' },
  { id: 'calculators', name: 'Calculators', icon: 'calc' },
  { id: 'text', name: 'Text & Reading', icon: 'book' },
  { id: 'tabs', name: 'Tabs & Sessions', icon: 'tabs' },
  { id: 'settings', name: 'Settings', icon: 'gear' },
];

export const AVAILABLE = [
  { ...qrMeta, mount: mountQR },
  { ...passwordGeneratorMeta, mount: mountGenerator },
  { ...passwordStrengthMeta, mount: mountStrength },
  { ...wordCounterMeta, mount: mountWordCounter },
  { ...charCounterMeta, mount: mountCharCounter },
  { ...jsonFormatterMeta, mount: mountJSONFormatter },
  { ...jsonValidatorMeta, mount: mountJSONValidator },
  { ...base64Meta, mount: mountBase64 },
  { ...urlMeta, mount: mountURL },
  { ...percentageMeta, mount: mountPercentage },
  { ...unitConverterMeta, mount: mountUnitConverter },
  { ...textFormatterMeta, mount: mountTextFormatter },
  { ...colorPickerMeta, mount: mountColorPicker },
  { ...gradientMeta, mount: mountGradient },
  { ...notesMeta, mount: mountNotes },
  { ...todosMeta, mount: mountTodos },
  { ...timeMeta, mount: mountTimeTools },
  { ...pomodoroMeta, mount: mountPomodoro },
  { ...reminderMeta, mount: mountReminders },
  { ...ttsMeta, mount: mountTTS },
  { ...contrastMeta, mount: mountContrast },
  { ...emojiPickerMeta, mount: mountEmojiPicker },
  { ...hashtagMeta, mount: mountHashtags },
  { ...csvViewerMeta, mount: mountCSVViewer },
  { ...metaTagViewerMeta, mount: mountMetaTagViewer },
  { ...sitemapMeta, mount: mountSitemapFinder },
  { ...robotsMeta, mount: mountRobotsViewer },
  { ...clipboardMeta, mount: mountClipboard },
  { ...fontSizeMeta, mount: mountFontSize },
  { ...pageZoomMeta, mount: mountPageZoom },
  { ...tabManagerMeta, mount: mountTabManager },
  { ...duplicateCleanerMeta, mount: mountDuplicateCleaner },
  { ...sessionSaverMeta, mount: mountSessionSaver },
  { ...readingModeMeta, mount: mountReadingMode },
  { ...linkExtractorMeta, mount: mountLinkExtractor },
  { ...imageDownloaderMeta, mount: mountImageDownloader },
  { ...darkModeMeta, mount: mountDarkMode },
  { ...flashcardMakerMeta, mount: mountFlashcards },
  { ...citationGeneratorMeta, mount: mountCitationGenerator },
  { ...htmlFormatterMeta, mount: mountHTMLFormatter },
  { ...cssFormatterMeta, mount: mountCSSFormatter },
  { ...jsFormatterMeta, mount: mountJSFormatter },
  { ...blockerMeta, mount: mountBlocker },
  { ...tabSleepMeta, mount: mountTabSleep },
  { ...bookmarkMeta, mount: mountBookmarks },
  { ...screenshotMeta, mount: mountScreenshot },
  { ...fontIdentifierMeta, mount: mountFontIdentifier },
  { ...hashtagAnalyzerMeta, mount: mountHashtagAnalyzer },
  { ...socialPostPreviewMeta, mount: mountSocialPostPreview },
  { ...characterLimitMeta, mount: mountCharacterLimit },
  { ...dyslexiaMeta, mount: mountDyslexia },
  { ...textHighlighterMeta, mount: mountHighlighter },
  { ...lineFocusMeta, mount: mountLineFocus },
  { ...speechToTextMeta, mount: mountSpeechToText },
  { ...dictionaryMeta, mount: mountDictionary },
  { ...pronunciationMeta, mount: mountPronunciation },
  { ...invoiceMeta, mount: mountInvoice },
  { ...receiptMeta, mount: mountReceipt },
  { ...signatureMeta, mount: mountSignature },
  { ...salaryMeta, mount: mountSalary },
  { ...currencyMeta, mount: mountCurrency },
  { ...gstMeta, mount: mountGST },
  { ...profitMeta, mount: mountProfit },
  { ...timeZoneMeta, mount: mountTimeZone },
  { ...instaCaptionMeta, mount: mountInstaCaption },
  { ...youtubeTagMeta, mount: mountYoutubeTags },
  { ...youtubeThumbMeta, mount: mountYoutubeThumb },
  { ...socialBioMeta, mount: mountSocialBio },
  { ...screenRecorderMeta, mount: mountScreenRecorder },
  { ...seoAnalyzerMeta, mount: mountSeoAnalyzer },
  { ...contractMeta, mount: mountContract },
  { ...websiteWordMeta, mount: mountWebsiteWordCounter },
  { ...pageSizeMeta, mount: mountPageSize },
  { ...techDetectorMeta, mount: mountTechDetector },
  { ...emiMeta, mount: mountEMI },
  { ...compoundMeta, mount: mountCompound },
  { ...discountMeta, mount: mountDiscount },
  { ...splitBillMeta, mount: mountSplitBill },
  { ...gradeMeta, mount: mountGrade },
  { ...gpaMeta, mount: mountGPA },
  { ...scientificMeta, mount: mountScientific },
  { ...textDiffMeta, mount: mountTextDiff },
  { ...markdownPreviewMeta, mount: mountMarkdownPreview },
  { ...markdownTableMeta, mount: mountMarkdownTable },
  { ...checksumMeta, mount: mountChecksum },
  { ...shadowMeta, mount: mountShadow },
  { ...radiusMeta, mount: mountRadius },
].map(t => ({ ...t, available: true }));

/* [id, name, section, short description] — every remaining spec tool. */
const SOON_ROWS = [
  // Productivity
  ['ai-text-summarizer', 'AI Text Summarizer', 'productivity', 'Summarize text — only when a real free on-device AI route exists.'],
  ['ai-email-writer', 'AI Email Writer', 'productivity', 'Draft emails — only with a genuine free AI route.'],
  ['ai-grammar-checker', 'AI Grammar Checker', 'productivity', 'Grammar help — only with a genuine free AI route.'],
  ['ai-translator', 'AI Translator', 'productivity', 'Translate text — only with a genuine free AI route.'],
  ['ai-rewriter', 'AI Rewriter', 'productivity', 'Rewrite text — only with a genuine free AI route.'],
  ['ai-text-explainer', 'AI Text Explainer', 'productivity', 'Explain difficult text — only with a genuine free AI route.'],
  ['ai-reply-generator', 'AI Reply Generator', 'productivity', 'Draft replies — only with a genuine free AI route.'],
  ['ai-blog-writer', 'AI Blog Writer', 'productivity', 'Blog drafts — only with a genuine free AI route.'],
  ['ai-caption-generator', 'AI Social Media Caption Generator', 'productivity', 'Captions — only with a genuine free AI route.'],
  ['ai-transcript-summarizer', 'AI YouTube Transcript Summarizer', 'productivity', 'Summarize transcripts — only with a genuine free AI route.'],
  ['email-inbox-cleaner', 'Email Inbox Cleaner', 'productivity', 'Organise a pasted or exported email list.'],
  ['email-attachment-finder', 'Email Attachment Finder', 'productivity', 'Find attachments in an exported mailbox list.'],
  ['email-template-library', 'Email Template Library', 'productivity', 'Ready-made email templates.'],
  ['email-followup-tracker', 'Email Follow-up Tracker', 'productivity', 'Track who still needs a reply.'],
  ['email-readability-analyzer', 'Email Readability Analyzer', 'productivity', 'Score how easy an email is to read.'],
  ['email-subject-tester', 'Email Subject Line Tester', 'productivity', 'Test subject lines before sending.'],
  ['email-link-checker', 'Email Link Checker', 'productivity', 'Check the links inside an email.'],
  ['email-html-previewer', 'Email HTML Previewer', 'productivity', 'Preview email HTML safely.'],
  ['mail-merge-assistant', 'Mail Merge Assistant', 'productivity', 'Personalise one message for many people.'],
  ['email-attachment-renamer', 'Email Attachment Renamer', 'productivity', 'Rename attachments in bulk from a list.'],
  ['research-workspace', 'Research Workspace', 'productivity', 'Collect notes and sources for one topic.'],
  ['source-credibility-checker', 'Source Credibility Checker', 'productivity', 'Checklist to judge a source — never a fake verdict.'],
  ['research-reference-collector', 'Research Reference Collector', 'productivity', 'Save references for later.'],
  ['quote-collector', 'Quote Collector', 'productivity', 'Save quotes with their source.'],
  ['article-reading-queue', 'Article Reading Queue', 'productivity', 'Queue articles to read later.'],
  ['research-comparison-board', 'Research Comparison Board', 'productivity', 'Compare options side by side.'],
  ['fact-check-assistant', 'Fact Check Assistant', 'productivity', 'Collects sources to check a claim — never declares a verdict it cannot verify.'],
  ['academic-paper-organizer', 'Academic Paper Organizer', 'productivity', 'Organise papers and notes.'],
  ['research-timeline-builder', 'Research Timeline Builder', 'productivity', 'Build a timeline of events.'],
  ['knowledge-graph-builder', 'Knowledge Graph Builder', 'productivity', 'Map how ideas connect.'],
  ['shopping-list-organizer', 'Shopping List Organizer', 'productivity', 'Organise shopping lists by store.'],
  ['product-spec-comparator', 'Product Specification Comparator', 'productivity', 'Compare product specs side by side.'],
  ['unit-price-comparator', 'Unit Price Comparator', 'productivity', 'Find the cheaper per-unit price.'],
  ['shopping-budget-planner', 'Shopping Budget Planner', 'productivity', 'Plan spending before you shop.'],
  ['warranty-expiry-tracker', 'Warranty Expiry Tracker', 'productivity', 'Track when warranties end.'],
  ['return-deadline-reminder', 'Return Deadline Reminder', 'productivity', 'Never miss a return window.'],
  ['product-review-organizer', 'Product Review Organizer', 'productivity', 'Keep product reviews in one place.'],
  ['size-conversion-assistant', 'Size Conversion Assistant', 'productivity', 'Convert clothing and shoe sizes.'],
  ['shopping-list-price-calculator', 'Shopping List Price Calculator', 'productivity', 'Total up a shopping list.'],
  ['product-spec-extractor', 'Product Specification Extractor', 'productivity', 'Pull specs out of pasted product text.'],
  ['trip-itinerary-planner', 'Trip Itinerary Planner', 'productivity', 'Plan a trip day by day.'],
  ['travel-packing-checklist', 'Travel Packing Checklist', 'productivity', 'Packing lists for trips.'],
  ['flight-details-organizer', 'Flight Details Organizer', 'productivity', 'Keep flight details in one place.'],
  ['hotel-booking-organizer', 'Hotel Booking Organizer', 'productivity', 'Keep hotel bookings in one place.'],
  ['travel-expense-splitter', 'Travel Expense Splitter', 'productivity', 'Split trip costs fairly.'],
  ['meeting-agenda-builder', 'Meeting Agenda Builder', 'productivity', 'Build a meeting agenda in minutes.'],
  ['event-countdown-planner', 'Event Countdown Planner', 'productivity', 'Plan events with countdowns.'],
  // PDF Master
  ['pdf-viewer', 'PDF Viewer', 'pdf', 'Open and read PDFs in the dashboard.'],
  ['pdf-merger', 'PDF Merger', 'pdf', 'Merge several PDFs into one, locally.'],
  ['pdf-splitter', 'PDF Splitter', 'pdf', 'Split a PDF into separate pages or ranges.'],
  ['pdf-compressor', 'PDF Compressor', 'pdf', 'Reduce PDF file size, locally.'],
  ['image-to-pdf', 'Image to PDF Converter', 'pdf', 'Turn images into a PDF, locally.'],
  ['pdf-to-image', 'PDF to Image Converter', 'pdf', 'Export PDF pages as images, locally.'],
  // Developer Toolbox
  ['qr-scanner', 'QR Code Scanner', 'developer', 'Read QR codes from an image.'],
  ['responsive-preview', 'Responsive Screen Preview', 'developer', 'Preview a page at phone, tablet and desktop sizes.'],
  ['css-spacing-inspector', 'CSS Spacing Inspector', 'developer', 'Inspect margins and padding on a page.'],
  ['element-dimension-viewer', 'Element Dimension Viewer', 'developer', 'See any element’s size on the page.'],
  ['layout-grid-overlay', 'Layout Grid Overlay', 'developer', 'Overlay a grid on the page to check alignment.'],
  ['flexbox-inspector', 'Flexbox Inspector', 'developer', 'Inspect flexbox layouts live.'],
  ['svg-optimizer', 'SVG Optimizer', 'developer', 'Shrink SVG files without changing how they look.'],
  ['favicon-preview-tester', 'Favicon Preview Tester', 'developer', 'Preview a favicon at real sizes.'],
  ['image-metadata-inspector', 'Image Metadata Inspector', 'developer', 'Read EXIF and metadata from an image.'],
  ['web-font-preview-studio', 'Web Font Preview Studio', 'developer', 'Preview fonts before using them.'],
  ['csv-column-mapper', 'CSV Column Mapper', 'developer', 'Rename and reorder CSV columns.'],
  ['csv-duplicate-finder', 'CSV Duplicate Row Finder', 'developer', 'Find duplicate rows in a CSV file.'],
  ['csv-data-cleaner', 'CSV Data Cleaner', 'developer', 'Clean messy CSV data.'],
  ['mime-type-inspector', 'MIME Type Inspector', 'developer', 'Identify a file’s real type.'],
  ['data-format-converter', 'Data Format Converter', 'developer', 'Convert between JSON, CSV, YAML and more.'],
  // SEO Master
  ['speed-checker', 'Website Speed Checker', 'seo', 'Measure page speed — only with a real free data route.'],
  ['broken-link-checker', 'Broken Link Checker', 'seo', 'Find broken links on a page.'],
  ['domain-info', 'Domain Information Checker', 'seo', 'Domain details — only with a real free data route.'],
  // Social Toolkit
  // Calculators
  ['distance-converter', 'Distance Converter', 'calculators', 'Convert distances between units.'],
  ['temperature-converter', 'Temperature Converter', 'calculators', 'Convert between °C, °F and K.'],
  ['fuel-cost-estimator', 'Fuel Cost Estimator', 'calculators', 'Estimate fuel cost for a trip.'],
  ['monthly-budget-tracker', 'Monthly Budget Tracker', 'calculators', 'Track income and spending each month.'],
  ['expense-categorizer', 'Expense Categorizer', 'calculators', 'Sort expenses into categories.'],
  ['subscription-tracker', 'Subscription Renewal Tracker', 'calculators', 'Track renewals so nothing surprises you.'],
  ['savings-goal-planner', 'Savings Goal Planner', 'calculators', 'Plan how to reach a savings target.'],
  ['net-worth-worksheet', 'Net Worth Worksheet', 'calculators', 'Assets minus liabilities, in one sheet.'],
  ['financial-goal-dashboard', 'Financial Goal Dashboard', 'calculators', 'All your money goals in one view.'],
  // Text & Reading
  ['website-translator', 'Website Translator', 'text', 'Translate page text in the browser.'],
  ['outline-builder', 'Outline Builder', 'text', 'Build an outline for any piece of writing.'],
  ['story-plot-planner', 'Story Plot Planner', 'text', 'Plan a story’s plot and characters.'],
  ['headline-idea-generator', 'Headline Idea Generator', 'text', 'Headline ideas for articles and posts.'],
  ['tone-converter', 'Tone Converter', 'text', 'Shift writing between formal and friendly tones.'],
  ['passive-voice-detector', 'Passive Voice Detector', 'text', 'Find passive voice in your writing.'],
  ['readability-analyzer', 'Readability Score Analyzer', 'text', 'Score how easy text is to read.'],
  ['repetition-detector', 'Repetition Detector', 'text', 'Find repeated words and phrases.'],
  ['sentence-shortener', 'Sentence Shortener', 'text', 'Shorten long sentences.'],
  ['inclusive-language-checker', 'Inclusive Language Checker', 'text', 'Flag language that could exclude readers.'],
  ['writing-goal-tracker', 'Writing Goal Tracker', 'text', 'Track daily writing targets.'],
  ['study-schedule-planner', 'Study Schedule Planner', 'text', 'Plan study sessions around exams.'],
  ['exam-countdown', 'Exam Countdown', 'text', 'Count down to exam day.'],
  ['quiz-question-builder', 'Quiz Question Builder', 'text', 'Build quiz questions from your notes.'],
  ['spaced-repetition-scheduler', 'Spaced Repetition Scheduler', 'text', 'Review at the right time to remember more.'],
  ['lecture-notes-organizer', 'Lecture Notes Organizer', 'text', 'Organise notes by lecture and subject.'],
  ['math-equation-solver', 'Math Equation Solver', 'text', 'Solve equations step by step.'],
  ['unit-dimension-analyzer', 'Unit Dimension Analyzer', 'text', 'Check units in a calculation.'],
  ['alt-text-inspector', 'Alt Text Inspector', 'text', 'Check images for missing alt text.'],
  ['image-accessibility-auditor', 'Image Accessibility Auditor', 'text', 'Audit images for accessibility issues.'],
  ['heading-structure-inspector', 'Heading Structure Inspector', 'text', 'Check a page’s heading order.'],
  ['keyboard-navigation-tester', 'Keyboard Navigation Tester', 'text', 'Test a page with keyboard only.'],
  ['link-text-checker', 'Link Text Accessibility Checker', 'text', 'Find vague link text like “click here”.'],
  ['table-accessibility-checker', 'Table Accessibility Checker', 'text', 'Check tables for accessibility.'],
  ['form-accessibility-inspector', 'Form Accessibility Inspector', 'text', 'Check forms for labels and errors.'],
  ['focus-order-visualizer', 'Focus Order Visualizer', 'text', 'See the tab order on a page.'],
  ['language-attribute-checker', 'Language Attribute Checker', 'text', 'Check a page’s language settings.'],
  ['motion-reduction-controller', 'Motion Reduction Controller', 'text', 'Reduce motion on pages that animate.'],
  // Tabs & Sessions
  ['download-organizer', 'Download Organizer', 'tabs', 'Sort downloads into folders automatically.'],
  ['website-change-monitor', 'Website Change Monitor', 'tabs', 'Get told when a page changes.'],
  ['price-tracker', 'Product Price Tracker', 'tabs', 'Track prices — only with a real free data route.'],
  ['coupon-finder', 'Coupon Finder', 'tabs', 'Find coupons — only with a real free data route.'],
  ['search-history-organizer', 'Search History Organizer', 'tabs', 'Organise your search history.'],
  ['webpage-archive', 'Webpage Archive', 'tabs', 'Save pages to read offline.'],
  ['smart-context-menu', 'Smart Context Menu', 'tabs', 'Useful actions on selected text.'],
  ['volume-booster', 'Volume Booster', 'tabs', 'Boost tab audio up to 600%.'],
  ['find-highlight', 'Find & Highlight', 'tabs', 'Highlight every match on a page.'],
  ['auto-refresh', 'Auto Refresh', 'tabs', 'Refresh a tab on a timer.'],
  ['quick-notes', 'Quick Notes', 'tabs', 'Save selected text as a quick note.'],
];

export const COMING_SOON = SOON_ROWS.map(([id, name, category, desc]) => ({
  id, name, category, desc, icon: 'clock', available: false,
}));

export function allTools() { return [...AVAILABLE, ...COMING_SOON]; }
export function getTool(id) { return allTools().find(t => t.id === id); }
export function toolsInSection(sectionId) {
  return allTools().filter(t => t.category === sectionId);
}
export function searchTools(query) {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return allTools().filter(t => (t.name + ' ' + t.desc + ' ' + t.category).toLowerCase().includes(q));
}
