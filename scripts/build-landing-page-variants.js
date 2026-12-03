const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const source = path.join(root, 'study-in-switzerland.html');
const target = path.join(root, 'study-in-switzerland-v2.html');
const distTarget = path.join(root, 'dist', 'study-in-switzerland-v2.html');

let html = fs.readFileSync(source, 'utf8');

html = html
  .replace(/<!-- AUS SEO START -->[\s\S]*?<!-- AUS SEO END -->\s*/g, '')
  .replace(/<title>[\s\S]*?<\/title>/, '<title>Study in Switzerland | Request AUS Information</title>')
  .replace(
    /<meta name="description" content="[^"]*">/,
    '<meta name="description" content="Discover applied business education, student life and accommodation at AUS in Switzerland, then request information from the admissions team.">'
  )
  .replace(/https:\/\/www\.aus\.swiss\/study-in-switzerland(?!-v2)/g, 'https://www.aus.swiss/study-in-switzerland-v2')
  .replace(/formId:\s*"fcde4d6a-6356-44b7-81ac-30187c8631ed"/g, 'formId: "bc82c584-8959-4df7-8f11-5fa55fc18b37"')
  .replace(/Bring your questions about programs, tuition, funding and the Swiss student permit\. An advisor will help you work out which route fits your budget and your plans\./g, 'Bring your questions about programs, admissions, student life and the Swiss student permit. An advisor will help you identify the route that fits your academic and professional goals.');

fs.writeFileSync(target, html, 'utf8');
fs.mkdirSync(path.dirname(distTarget), { recursive: true });
fs.writeFileSync(distTarget, html, 'utf8');

console.log('Built study-in-switzerland-v2.html with the dedicated HubSpot form and no program-cost presentation.');

const v3Target = path.join(root, 'study-in-switzerland-v3.html');
const v3DistTarget = path.join(root, 'dist', 'study-in-switzerland-v3.html');
const v3MediaDir = path.join(root, 'media', 'study-in-switzerland-v3');
fs.mkdirSync(v3MediaDir, { recursive: true });

[
  ['global community.svg', 'global-community.svg'],
  ['industry expertise.svg', 'industry-expertise.svg'],
  ['beyond admission.svg', 'beyond-admissions.svg'],
  ['practice lead learning.svg', 'practice-led-learning.svg']
].forEach(([sourceName, targetName]) => {
  fs.copyFileSync(
    path.join(root, 'assets', 'uplift-concept', sourceName),
    path.join(v3MediaDir, targetName)
  );
});

function inlineDifferenceIcon(fileName) {
  return fs.readFileSync(path.join(v3MediaDir, fileName), 'utf8')
    .replace(/^\s*<\?xml[^>]*>\s*/i, '')
    .replace(/<svg\b([^>]*)>/i, '<svg class="icon-svg" aria-hidden="true" focusable="false"$1>');
}

const differenceIcons = {
  community: inlineDifferenceIcon('global-community.svg'),
  expertise: inlineDifferenceIcon('industry-expertise.svg'),
  admissions: inlineDifferenceIcon('beyond-admissions.svg'),
  learning: inlineDifferenceIcon('practice-led-learning.svg')
};

const hubspotFormCss = `
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
*{box-sizing:border-box}
html,body{margin:0!important;padding:0!important;background:transparent!important;color:#22295f!important;font-family:'Inter',Arial,sans-serif!important}
form{margin:0!important;padding:0!important;font-family:'Inter',Arial,sans-serif!important}
form h1{margin:0 0 18px!important;color:#22295f!important;font-family:'Inter',Arial,sans-serif!important;font-size:25px!important;font-weight:800!important;line-height:1.12!important;letter-spacing:-.025em!important}
fieldset{max-width:none!important;margin:0!important;padding:0!important;border:0!important}
.form-columns-2{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:12px!important}
.form-columns-2 .hs-form-field{width:auto!important;float:none!important}
.hs-form-field{margin:0 0 12px!important}
.hs-form-field>label{display:block!important;margin:0 0 6px!important;color:#22295f!important;font-size:12px!important;font-weight:700!important;line-height:1.35!important;letter-spacing:.01em!important}
input.hs-input:not([type=checkbox]):not([type=radio]):not([type=hidden]),select.hs-input,textarea.hs-input{display:block!important;width:100%!important;min-height:44px!important;margin:0!important;padding:10px 13px!important;border:1px solid rgba(34,41,95,.22)!important;border-radius:10px!important;background:#fff!important;color:#22295f!important;font-family:'Inter',Arial,sans-serif!important;font-size:13px!important;line-height:1.3!important;box-shadow:none!important;transition:border-color .2s ease,box-shadow .2s ease!important}
textarea.hs-input{min-height:82px!important;resize:vertical!important}
select.hs-input{height:44px!important;padding-right:34px!important}
input.hs-input:focus,select.hs-input:focus,textarea.hs-input:focus{border-color:#be1f3d!important;outline:0!important;box-shadow:0 0 0 3px rgba(190,31,61,.12)!important}
form.hs-form .hs_phone div.hs-input.hs-fieldtype-intl-phone{display:grid!important;grid-template-columns:minmax(0,1.15fr) minmax(0,.85fr)!important;gap:10px!important;width:100%!important;min-height:0!important;margin:0!important;padding:0!important;border:0!important;border-radius:0!important;background:transparent!important;box-shadow:none!important}
form.hs-form .hs_phone div.hs-input.hs-fieldtype-intl-phone>select.hs-input,form.hs-form .hs_phone div.hs-input.hs-fieldtype-intl-phone>input[type=tel].hs-input{display:block!important;width:100%!important;min-width:0!important;margin:0!important}
.inputs-list{margin:4px 0 8px!important;padding:0!important;list-style:none!important}
.inputs-list li{margin:5px 0!important;padding:0!important;line-height:1.35!important}
.inputs-list label{display:flex!important;align-items:flex-start!important;gap:8px!important;color:#3f4772!important;font-size:11.5px!important;line-height:1.4!important}
input[type=checkbox],input[type=radio]{flex:0 0 auto!important;margin:2px 0 0!important;accent-color:#be1f3d!important}
.hs-richtext,.legal-consent-container,.legal-consent-container p{margin:0!important;color:#60678c!important;font-size:10.5px!important;line-height:1.45!important}
.legal-consent-container a[href*="privacy" i],.hs-richtext a[href*="privacy" i]{color:#22295f!important;text-decoration:underline!important;text-decoration-thickness:1px!important;text-underline-offset:2px!important}
.hs-error-msgs{margin:4px 0 0!important;padding:0!important;list-style:none!important}
.hs-error-msg,.hs-error-msgs label{color:#a71935!important;font-size:10.5px!important;font-weight:600!important}
.hs_submit{margin-top:10px!important}
.actions{margin:0!important;padding:0!important}
.hs-button{display:block!important;width:100%!important;min-height:46px!important;margin:0!important;padding:11px 22px!important;border:0!important;border-radius:999px!important;background:#be1f3d!important;color:#fff!important;font-family:'Inter',Arial,sans-serif!important;font-size:13px!important;font-weight:800!important;line-height:1.2!important;text-align:center!important;cursor:pointer!important;box-shadow:0 10px 24px rgba(190,31,61,.2)!important;transition:background .2s ease,transform .2s ease!important}
.hs-button:hover{background:#a71935!important;transform:translateY(-1px)!important}
.submitted-message{padding:22px!important;border:1px solid rgba(34,41,95,.14)!important;border-radius:14px!important;background:#f7f7f5!important;color:#22295f!important;font-family:'Inter',Arial,sans-serif!important;line-height:1.6!important}
@media(max-width:560px){form h1{font-size:22px!important}.form-columns-2{grid-template-columns:1fr!important;gap:0!important}.hs-form-field{margin-bottom:10px!important}form.hs-form .hs_phone div.hs-input.hs-fieldtype-intl-phone{grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr)!important;gap:8px!important}}
`;

const v3Styles = `
/* Study in Switzerland V3: current portfolio and AUS Difference. */
.lp-program-levels{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:22px;margin-top:clamp(34px,5vw,56px)}
.lp-program-level{padding:clamp(24px,3.2vw,38px);border:1px solid rgba(34,41,95,.14);border-radius:22px;background:#fff;box-shadow:0 18px 46px rgba(17,24,39,.07)}
.lp-program-level-head{display:flex;align-items:flex-start;justify-content:space-between;gap:20px;padding-bottom:22px;border-bottom:1px solid rgba(34,41,95,.12)}
.lp-program-kicker{display:block;margin-bottom:7px;color:var(--crimson);font-size:11px;font-weight:850;letter-spacing:.12em;text-transform:uppercase}
.lp-program-level h3{margin:0;color:var(--navy);font-family:var(--font-display);font-size:clamp(25px,3vw,36px);line-height:1.08}
.lp-program-level-head p{max-width:300px;margin:0;color:var(--ink-soft);font-size:13px;line-height:1.6}
.lp-program-list{display:grid;gap:0;margin-top:8px}
.lp-program-link{display:grid;grid-template-columns:36px minmax(0,1fr) 24px;gap:12px;align-items:center;padding:15px 4px;border-bottom:1px solid rgba(34,41,95,.1);color:var(--navy);transition:color .22s var(--ease),transform .22s var(--ease)}
.lp-program-link:last-child{border-bottom:0}
.lp-program-link:hover{color:var(--crimson);transform:translateX(4px)}
.lp-program-index{display:grid;place-items:center;width:32px;height:32px;border-radius:50%;background:var(--paper);color:var(--crimson);font-size:11px;font-weight:850}
.lp-program-name{font-size:14px;font-weight:760;line-height:1.35}
.lp-program-arrow{font-size:18px;text-align:right}
.lp-advanced-routes{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px;margin-top:22px}
.lp-advanced-route{display:flex;align-items:center;justify-content:space-between;gap:22px;padding:24px 26px;border-radius:18px;background:var(--navy);color:#fff;transition:transform .24s var(--ease),background .24s var(--ease)}
.lp-advanced-route:hover{background:#171d4b;color:#fff;transform:translateY(-3px)}
.lp-advanced-route small{display:block;margin-bottom:6px;color:rgba(255,255,255,.62);font-size:10px;font-weight:800;letter-spacing:.11em;text-transform:uppercase}
.lp-advanced-route strong{font-family:var(--font-display);font-size:20px;line-height:1.2}
.lp-advanced-route span{font-size:22px}
.lp-difference{background:#fff}
.lp-difference-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));margin-top:clamp(34px,5vw,56px)}
.lp-difference-card{position:relative;min-height:330px;padding:22px clamp(20px,2.6vw,36px) 28px;text-align:center}
.lp-difference-card:not(:last-child){border-right:1px solid rgba(34,41,95,.18)}
.lp-difference-icon{display:grid;place-items:center;height:142px;margin-bottom:34px}
.lp-difference-icon .icon-svg{display:block;width:190px;height:190px;max-width:none;overflow:visible;transform:scale(1.24);transition:transform .35s var(--ease)}
.lp-difference-card:hover .lp-difference-icon .icon-svg{transform:scale(1.31)}
.lp-difference-card:nth-child(1) .icon-svg .cls-1,.lp-difference-card:nth-child(2) .icon-svg .cls-1,.lp-difference-card:nth-child(3) .icon-svg .cls-1{fill:#10213f}
.lp-difference-card:nth-child(1) .icon-svg .cls-2,.lp-difference-card:nth-child(3) .icon-svg .cls-2{fill:#830000}
.lp-difference-card:nth-child(2) .icon-svg .cls-2,.lp-difference-card:nth-child(4) .icon-svg .cls-2{fill:#10213f}
.lp-difference-card:nth-child(2) .icon-svg .cls-3,.lp-difference-card:nth-child(4) .icon-svg .cls-3{fill:#830000}
.lp-difference-card:nth-child(4) .icon-svg .cls-1{fill:none}
.lp-difference-card:nth-child(1) .icon-svg>path:first-of-type{transform-box:view-box;transform-origin:center;animation:communityOrbit 8s linear infinite}
.lp-difference-card:nth-child(2) .icon-svg>g:first-of-type{transform-box:fill-box;transform-origin:center bottom;animation:expertiseRise 3.2s ease-in-out infinite}
.lp-difference-card:nth-child(3) .icon-svg>path:first-of-type{transform-box:view-box;transform-origin:center;animation:admissionArrow 2.6s ease-in-out infinite}
.lp-difference-card:nth-child(4) .icon-svg>path:nth-of-type(2){transform-box:fill-box;transform-origin:center;animation:learningCap 3s ease-in-out infinite}
@keyframes communityOrbit{to{transform:rotate(360deg)}}
@keyframes expertiseRise{0%,100%{transform:scaleY(.86)}50%{transform:scaleY(1)}}
@keyframes admissionArrow{0%,100%{transform:translateX(-8px)}50%{transform:translateX(9px)}}
@keyframes learningCap{0%,100%{transform:translateY(7px) rotate(-1deg)}50%{transform:translateY(-9px) rotate(1deg)}}
.lp-difference-card h3{margin:0 0 14px;color:var(--navy);font-family:var(--font-display);font-size:24px;line-height:1.05}
.lp-difference-card p{max-width:230px;margin:0 auto;color:var(--ink-soft);font-size:14.5px;line-height:1.65}
.lp-ab-hero-form,.lp-ab-hero-form *{font-family:var(--font-body)!important}
.lp-ab-hero-form .hs-form-field>label{color:var(--navy)!important;font-weight:750!important}
.lp-ab-hero-form input.hs-input:not([type="checkbox"]):not([type="radio"]):not([type="hidden"]),.lp-ab-hero-form select.hs-input,.lp-ab-hero-form textarea.hs-input{border:1px solid rgba(34,41,95,.2)!important;border-radius:9px!important;background:#fff!important;color:var(--navy)!important;box-shadow:none!important}
.lp-ab-hero-form input.hs-input:focus,.lp-ab-hero-form select.hs-input:focus,.lp-ab-hero-form textarea.hs-input:focus{border-color:var(--crimson)!important;box-shadow:0 0 0 3px rgba(190,31,61,.12)!important;outline:0!important}
.lp-ab-hero-form form.hs-form .hs_phone div.hs-input.hs-fieldtype-intl-phone{display:grid!important;grid-template-columns:minmax(0,1.15fr) minmax(0,.85fr)!important;gap:10px!important;width:100%!important;min-height:0!important;margin:0!important;padding:0!important;border:0!important;border-radius:0!important;background:transparent!important;box-shadow:none!important}
.lp-ab-hero-form form.hs-form .hs_phone div.hs-input.hs-fieldtype-intl-phone>select.hs-input,.lp-ab-hero-form form.hs-form .hs_phone div.hs-input.hs-fieldtype-intl-phone>input[type=tel].hs-input{display:block!important;width:100%!important;min-width:0!important;margin:0!important}
.lp-ab-hero-form .hs-button{width:100%!important;border:0!important;border-radius:999px!important;background:var(--crimson)!important;color:#fff!important;font-weight:800!important;cursor:pointer!important}
.lp-ab-hero-form .hs-button:hover{background:#a71935!important}
.lp-ab-hero-form .lp-ab-form-note{display:block!important;margin:12px 4px 0!important;color:#565f8c!important;font-size:11px!important;line-height:1.45!important;text-align:center!important}
@media(max-width:980px){.lp-program-levels,.lp-difference-grid{grid-template-columns:1fr 1fr}.lp-difference-card:nth-child(2){border-right:0}.lp-difference-card:nth-child(-n+2){border-bottom:1px solid rgba(34,41,95,.18)}}
@media(max-width:700px){.lp-program-levels,.lp-advanced-routes,.lp-difference-grid{grid-template-columns:1fr}.lp-program-level-head{display:block}.lp-program-level-head p{margin-top:12px}.lp-difference-card{min-height:0;padding:25px 18px 38px}.lp-difference-card:not(:last-child){border-right:0;border-bottom:1px solid rgba(34,41,95,.18)}.lp-difference-icon{height:132px;margin-bottom:32px}.lp-difference-icon .icon-svg{width:180px;height:180px}}
@media(prefers-reduced-motion:reduce){.lp-difference-icon .icon-svg *{animation:none!important}.lp-difference-icon .icon-svg{transition:none!important}}
`;

const v3Programs = `<section class="lp-section alt" id="programs" data-chapter="02" data-chapter-label="Academic Portfolio">
  <div class="wrap">
    <div class="lp-section-head"><span class="eyebrow">Academic Portfolio</span><h2>Choose the business pathway that fits your ambition.</h2><p class="lp-lead">Build broad business capability and focused expertise through English-taught, practice-led study in Switzerland. Explore the current AUS portfolio by study level.</p></div>
    <div class="lp-program-levels">
      <article class="lp-program-level">
        <div class="lp-program-level-head"><div><span class="lp-program-kicker">Undergraduate</span><h3>Bachelor’s programs</h3></div><p>Develop business foundations and specialize in a field connected to current industries.</p></div>
        <div class="lp-program-list">
          <a class="lp-program-link" href="programs/bachelors/aviation-business-airport-operations.html"><span class="lp-program-index">01</span><span class="lp-program-name">Aviation Business &amp; Airport Operations</span><span class="lp-program-arrow">→</span></a>
          <a class="lp-program-link" href="programs/bachelors/business-analytics-ai-applications.html"><span class="lp-program-index">02</span><span class="lp-program-name">Business Analytics &amp; AI Applications</span><span class="lp-program-arrow">→</span></a>
          <a class="lp-program-link" href="programs/bachelors/entrepreneurship-innovation-family-business.html"><span class="lp-program-index">03</span><span class="lp-program-name">Entrepreneurship, Innovation &amp; Family Business</span><span class="lp-program-arrow">→</span></a>
          <a class="lp-program-link" href="programs/bachelors/finance-fintech-digital-banking.html"><span class="lp-program-index">04</span><span class="lp-program-name">Finance, FinTech &amp; Digital Banking</span><span class="lp-program-arrow">→</span></a>
          <a class="lp-program-link" href="programs/bachelors/hospitality-management.html"><span class="lp-program-index">05</span><span class="lp-program-name">Hospitality Management</span><span class="lp-program-arrow">→</span></a>
          <a class="lp-program-link" href="programs/bachelors/international-business-trade-supply-chain.html"><span class="lp-program-index">06</span><span class="lp-program-name">International Business, Trade &amp; Supply Chain</span><span class="lp-program-arrow">→</span></a>
        </div>
      </article>
      <article class="lp-program-level">
        <div class="lp-program-level-head"><div><span class="lp-program-kicker">Graduate</span><h3>Master’s programs</h3></div><p>Advance your strategic leadership through focused, applied management study.</p></div>
        <div class="lp-program-list">
          <a class="lp-program-link" href="programs/masters/ai-strategy-digital-transformation.html"><span class="lp-program-index">01</span><span class="lp-program-name">AI Strategy &amp; Digital Transformation</span><span class="lp-program-arrow">→</span></a>
          <a class="lp-program-link" href="programs/masters/aviation-strategy-sustainability-leadership.html"><span class="lp-program-index">02</span><span class="lp-program-name">Aviation Strategy, Sustainability &amp; Leadership</span><span class="lp-program-arrow">→</span></a>
          <a class="lp-program-link" href="programs/masters/financial-strategy-investment-fintech.html"><span class="lp-program-index">03</span><span class="lp-program-name">Financial Strategy, Investment &amp; FinTech</span><span class="lp-program-arrow">→</span></a>
          <a class="lp-program-link" href="programs/masters/global-strategy-risk-supply-chain-leadership.html"><span class="lp-program-index">04</span><span class="lp-program-name">Global Strategy, Risk &amp; Supply Chain Leadership</span><span class="lp-program-arrow">→</span></a>
          <a class="lp-program-link" href="programs/masters/innovation-growth-family-enterprise-leadership.html"><span class="lp-program-index">05</span><span class="lp-program-name">Innovation, Growth &amp; Family Enterprise Leadership</span><span class="lp-program-arrow">→</span></a>
          <a class="lp-program-link" href="programs/masters/international-hospitality-management.html"><span class="lp-program-index">06</span><span class="lp-program-name">International Hospitality Management</span><span class="lp-program-arrow">→</span></a>
        </div>
      </article>
    </div>
    <div class="lp-advanced-routes">
      <a class="lp-advanced-route" href="programs/doctorate/dba.html"><span><small>Doctoral study</small><strong>Doctorate in Business Administration</strong></span><span>→</span></a>
      <a class="lp-advanced-route" href="programs/federal-diploma.html"><span><small>Professional qualification</small><strong>Swiss Federal Diploma in Business Administration</strong></span><span>→</span></a>
    </div>
  </div>
</section>`;

const v3Difference = `<section class="lp-section lp-difference" id="aus-difference" data-chapter="03" data-chapter-label="The AUS Difference">
  <div class="wrap">
    <div class="lp-section-head"><span class="eyebrow">Why AUS</span><h2>The AUS Difference.</h2><p class="lp-lead">An international, practice-led learning environment with support that continues beyond admission.</p></div>
    <div class="lp-difference-grid">
      <article class="lp-difference-card"><div class="lp-difference-icon">${differenceIcons.community}</div><h3>Global<br>Community</h3><p>A diverse, international environment that expands your perspective.</p></article>
      <article class="lp-difference-card"><div class="lp-difference-icon">${differenceIcons.expertise}</div><h3>Industry<br>Expertise</h3><p>Learn from professionals and connect with leading global companies.</p></article>
      <article class="lp-difference-card"><div class="lp-difference-icon">${differenceIcons.admissions}</div><h3>Beyond<br>Admissions</h3><p>Visa assistance, housing guidance and support at every step of your journey to Switzerland.</p></article>
      <article class="lp-difference-card"><div class="lp-difference-icon">${differenceIcons.learning}</div><h3>Practice-led<br>Learning</h3><p>Turning knowledge into real business experience.</p></article>
    </div>
  </div>
</section>`;

let v3Html = html
  .replace(/Study in Switzerland \| Request AUS Information/g, 'Study in Switzerland | Explore AUS Programs')
  .replace(/Discover applied business education, student life and accommodation at AUS in Switzerland, then request information from the admissions team\./g, 'Explore current AUS business programs, practice-led learning, student life and accommodation in Switzerland, then request information from Admissions.')
  .replace(/study-in-switzerland-v2/g, 'study-in-switzerland-v3')
  .replace(/https:\/\/cdn\.prod\.website-files\.com\/6a3268e6b878fd22920cd747\/6aaa4a665311c16ac0174ce7_20080619-DSC_0347\.webp/g, 'https://cdn.prod.website-files.com/6a3268e6b878fd22920cd747/6b0420a969a8f75ea2bf703a_hero-students-switzerland.webp')
  .replace(/formId:\s*"bc82c584-8959-4df7-8f11-5fa55fc18b37"/g, 'formId: "56496232-d8ac-4f8b-8238-3e67dd3a0af3"')
  .replace(/form_id:\s*"fcde4d6a-6356-44b7-81ac-30187c8631ed"/g, 'form_id: "56496232-d8ac-4f8b-8238-3e67dd3a0af3"')
  .replace(/form_name:\s*"study_in_switzerland"/g, 'form_name: "study_in_switzerland_v3"')
  .replace(/<p class="lp-ab-form-note">[\s\S]*?<\/p>/, '<p class="lp-ab-form-note">Submit the form to receive information about AUS programs, admissions and studying in Switzerland.</p>')
  .replace(/<section class="lp-section alt" id="programs"[\s\S]*?<\/section>\s*<section class="lp-section" id="switzerland"/, `${v3Programs}\n${v3Difference}\n<section class="lp-section" id="switzerland"`)
  .replace('data-chapter="03" data-chapter-label="Why Switzerland"', 'data-chapter="04" data-chapter-label="Why Switzerland"')
  .replace('data-chapter="04" data-chapter-label="Why AUS"', 'data-chapter="05" data-chapter-label="Why AUS"')
  .replace('data-chapter="05" data-chapter-label="Next Steps"', 'data-chapter="06" data-chapter-label="Next Steps"')
  .replace('</style>', `${v3Styles}\n</style>`);

v3Html = v3Html.replace(
  /region:\s*"eu1",\s*target:\s*"#aus-brochure-form",\s*onFormSubmitted:/,
  `region: "eu1",\n                css: ${JSON.stringify(hubspotFormCss)},\n                target: "#aus-brochure-form",\n                onFormReady: function (form) {\n                  var formElement = form && form[0] ? form[0] : form;\n                  var formDocument = formElement && formElement.ownerDocument;\n                  if (!formDocument || formDocument.getElementById("aus-hubspot-form-theme")) return;\n                  var theme = formDocument.createElement("style");\n                  theme.id = "aus-hubspot-form-theme";\n                  theme.textContent = ${JSON.stringify(hubspotFormCss)};\n                  formDocument.head.appendChild(theme);\n                },\n                onFormSubmitted:`
);

fs.writeFileSync(v3Target, v3Html, 'utf8');
fs.mkdirSync(path.dirname(v3DistTarget), { recursive: true });
fs.writeFileSync(v3DistTarget, v3Html, 'utf8');

console.log('Built study-in-switzerland-v3.html with the current portfolio, AUS Difference, and dedicated HubSpot form.');

const aviationPages = [
  'aviation-management.html',
  'aviation-management-specialization.html'
];

for (const fileName of aviationPages) {
  const file = path.join(root, fileName);
  if (!fs.existsSync(file)) continue;
  let aviationHtml = fs.readFileSync(file, 'utf8');
  aviationHtml = aviationHtml
    .replace(
      /<li><strong>A dual Swiss and US degree<\/strong> — BSc from AUS plus a BBA from Tiffin University\.<\/li>/gi,
      '<li><strong>Applied aviation learning</strong> — connect airport operations, business strategy and sustainability with practical industry contexts.</li>'
    )
    .replace(
      /<p>All enrolled students graduate with two degrees: one from AUS in Switzerland and one from Tiffin University in the United States\.<\/p>/gi,
      '<p>Students complete an applied AUS aviation pathway designed around airport operations, aviation strategy, sustainability and leadership.</p>'
    )
    .replace(/https:\/\/meetings-eu1\.hubspot\.com\/jonathan-hilton\/advisory-session[^"']*/gi, 'https://share-eu1.hsforms.com/11syZtqHyQeS44OepgqCVtQfwv24')
    .replace(/(?:\.\.\/)*bachelors-degree\/aviation-management\/?/g, 'programs/bachelors/aviation-business-airport-operations.html')
    .replace(/(?:\.\.\/)*masters-degree\/aviation-management\/?/g, 'programs/masters/aviation-strategy-sustainability-leadership.html')
    .replace(/(?:\.\.\/)*bachelors-degree\/?/g, 'programs.html#bachelor')
    .replace(/(?:\.\.\/)*masters-degree\/?/g, 'programs.html#master');
  fs.writeFileSync(file, aviationHtml, 'utf8');
  fs.mkdirSync(path.join(root, 'dist'), { recursive: true });
  fs.writeFileSync(path.join(root, 'dist', fileName), aviationHtml, 'utf8');
}

console.log('Refreshed the two aviation landing-page variants for the current AUS portfolio.');
