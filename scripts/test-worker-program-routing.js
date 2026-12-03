const fs = require('fs');
const path = require('path');
const vm = require('vm');

const workerPath = path.resolve(__dirname, '..', 'worker.html');
const workerSource = fs.readFileSync(workerPath, 'utf8');
const helperSource = workerSource.slice(0, workerSource.indexOf('export default'));
const sandbox = {};

vm.runInNewContext(
  `${helperSource}\nthis.__workerProgramTest = { directProgramResponse, directVerifiedInstitutionResponse, findSiteTopics, scorePage, ensureTopicLinks, sanitizeAusLinks, sanitizeHistory };`,
  sandbox
);

const { directProgramResponse, directVerifiedInstitutionResponse, findSiteTopics, scorePage, ensureTopicLinks, sanitizeAusLinks, sanitizeHistory } = sandbox.__workerProgramTest;

const finance = directProgramResponse("Tell me about the master's in financial strategy and FinTech");
if (!finance || !finance.answer.includes('/masters-degree/financial-strategy-investment-fintech')) {
  throw new Error('Master finance query did not resolve to the verified program URL.');
}

const shortFinance = directProgramResponse("Tell me about the Master's in Finance");
if (!shortFinance || !shortFinance.answer.includes('/masters-degree/financial-strategy-investment-fintech')) {
  throw new Error('Short Master finance query did not resolve to the verified program URL.');
}

const hospitality = directProgramResponse('What can I study in hospitality?');
if (!hospitality || !hospitality.answer.includes('/bachelors-degree/hospitality-management')) {
  throw new Error('Hospitality query did not resolve to the verified program URL.');
}

const mastersHospitality = directProgramResponse("Tell me about the master's in International Hospitality Management");
if (!mastersHospitality || !mastersHospitality.answer.includes('/masters-degree/international-hospitality-management')) {
  throw new Error('Master hospitality query did not resolve to the verified program URL.');
}

const masters = directProgramResponse('What masters programs do you offer?');
if (!masters || masters.answer.includes('https://www.aus.swiss/masters-degree\n') || !masters.answer.includes('/masters-degree/ai-strategy-digital-transformation') || !masters.answer.includes('/masters-degree/international-hospitality-management')) {
  throw new Error('General Master query did not return the current verified portfolio.');
}

const repairedBachelor = sanitizeAusLinks('See https://www.aus.swiss/bachelors-degree for details.');
if (!repairedBachelor.includes('https://www.aus.swiss/programs#bachelor')) {
  throw new Error('Bare bachelor URL was not repaired.');
}

const invented = sanitizeAusLinks('See https://www.aus.swiss/masters-degree/not-a-real-program.');
if (invented.includes('not-a-real-program') || !invented.includes('https://www.aus.swiss/programs')) {
  throw new Error('Invented program URL was not rejected.');
}

const cleanedHistory = sanitizeHistory([
  { role: 'user', content: 'Tell me about dual degrees with Tiffin.' },
  { role: 'assistant', content: 'That topic is not part of the current published portfolio.' },
  { role: 'user', content: 'Who is on the AUS team?' }
]);
if (cleanedHistory.some(item => /tiffin|dual\s*degree/i.test(item.content)) || cleanedHistory.length !== 2) {
  throw new Error('Retired-topic history was not removed before the next question.');
}

const qsRanking = directVerifiedInstitutionResponse('Is AUS QS ranked?');
if (!qsRanking || !qsRanking.answer.includes('Top 2') || !qsRanking.answer.includes('https://www.aus.swiss/rankings') || qsRanking.sources.length !== 2) {
  throw new Error('QS ranking query did not return verified facts and referenced links.');
}

const governanceTopics = findSiteTopics('Who is responsible for governance and leadership at AUS?');
if (!governanceTopics.length || governanceTopics[0].url !== 'https://www.aus.swiss/governance') {
  throw new Error('Governance query did not resolve to the dedicated page.');
}

const accreditationTopics = findSiteTopics('What accreditations does AUS have?');
if (!accreditationTopics.some(topic => topic.url === 'https://www.aus.swiss/accreditation')) {
  throw new Error('Accreditation query did not resolve to the dedicated page.');
}

const housingScore = scorePage(
  { title: 'Housing', url: 'https://www.aus.swiss/housing', content: 'Student accommodation and rooms.' },
  'What housing and accommodation are available?'
);
const unrelatedScore = scorePage(
  { title: 'About AUS', url: 'https://www.aus.swiss/about-us', content: 'General institutional information.' },
  'What housing and accommodation are available?'
);
if (housingScore <= unrelatedScore) {
  throw new Error('Dedicated housing page was not prioritized in retrieval.');
}

const linkedHousingAnswer = ensureTopicLinks('AUS provides student accommodation options.', 'Tell me about housing.');
if (!linkedHousingAnswer.includes('https://www.aus.swiss/housing')) {
  throw new Error('Topic answer did not include its referenced page link.');
}

console.log('Worker program routing checks passed.');
