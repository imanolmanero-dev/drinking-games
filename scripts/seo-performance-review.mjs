import { google } from 'googleapis';
import { readFileSync, writeFileSync } from 'node:fs';
import { EN_TOTAL_DEFINITION, safeApiFailure } from './seo-reporting.mjs';

const siteUrl = 'https://bebergames.com/';
const auth = new google.auth.GoogleAuth({
  credentials: JSON.parse(process.env.GCP_CREDENTIALS),
  scopes: ['https://www.googleapis.com/auth/webmasters.readonly'],
});
const client = google.searchconsole({version: 'v1', auth});
const filter = (dimension, operator, expression) => [{groupType: 'and', filters: [{dimension, operator, expression}]}];
const en = EN_TOTAL_DEFINITION.dimensionFilterGroups;
const es = filter('page', 'excludingRegex', en[0].filters[0].expression);
const experiment = filter('page', 'equals', siteUrl + 'juegos/verdad-o-reto');
const cluster = new Set(JSON.parse(readFileSync('docs/verdad-o-reto-meta-test.md', 'utf8')
  .match(/```json\s*([\s\S]+?)```/)[1]));
const result = {};

async function query(label, startDate, endDate, dimensionFilterGroups, dimensions = [], keep = () => true) {
  try {
    const {data} = await client.searchanalytics.query({siteUrl, requestBody: {
      startDate, endDate, dimensions, dimensionFilterGroups, rowLimit: 25000,
      aggregationType: 'auto', dataState: 'final', type: 'web',
    }});
    if (data?.responseAggregationType !== 'byPage' || ('rows' in data && !Array.isArray(data.rows))) {
      result[label] = {startDate, endDate, status: 'invalid_response'};
      return;
    }
    const rows = data.rows ?? [];
    if (rows.some(row => !['clicks', 'impressions', 'ctr', 'position']
      .every(key => Number.isFinite(row?.[key]) && row[key] >= 0)
      || row.ctr > 1 || row.clicks > row.impressions
      || (dimensions.length && (row.keys?.length !== dimensions.length
        || !row.keys.every(value => typeof value === 'string'))))) {
      result[label] = {startDate, endDate, status: 'invalid_metrics'};
      return;
    }
    result[label] = {startDate, endDate, status: rows.length ? 'observed' : 'no_observation',
      aggregation: data.responseAggregationType, fetched: rows.length, rows: rows.filter(keep)};
  } catch (error) {
    result[label] = {startDate, endDate, status: 'request_failed', ...safeApiFailure(error)};
  }
}

const current = ['2026-10-26', '2026-11-22'];
const previous = ['2026-09-28', '2026-10-25'];
const groups = [
  ['enDays', ...current, en, ['date']],
  ['esDays', ...current, es, ['date']],
  ['en28', ...current, en], ['enPrev28', ...previous, en],
  ['es28', ...current, es], ['esPrev28', ...previous, es],
  ['enCountries', ...current, en, ['country']],
  ['enPrevCountries', ...previous, en, ['country']],
  ['enCountries7', '2026-11-16', '2026-11-22', en, ['country']],
  ['enPrevCountries7', '2026-11-09', '2026-11-15', en, ['country']],
  ['enPages', ...current, en, ['page']], ['enPrevPages', ...previous, en, ['page']],
  ['enQueries', ...current, en, ['page', 'query']],
  ['enPageDays', ...current, en, ['page', 'date']],
  ['esPages7', '2026-11-16', '2026-11-22', es, ['page']],
  ['esPrevPages7', '2026-11-09', '2026-11-15', es, ['page']],
];
for (const [label, start, end] of [
  ['pre', '2026-09-28', '2026-10-25'],
  ['postPartial', '2026-11-03', '2026-11-22'],
  ['beforeRemediation', '2026-11-03', '2026-11-19'],
  ['afterRemediation', '2026-11-21', '2026-11-22'],
]) {
  groups.push([`experiment_${label}`, start, end, experiment],
    [`experimentQueries_${label}`, start, end, experiment, ['query'],
      row => cluster.has(row.keys[0]) || row.keys[0] === 'verdad o reto']);
}
for (let index = 0; index < groups.length; index += 4) {
  await Promise.all(groups.slice(index, index + 4).map(args => query(...args)));
}

result.inspection = {};
const paths = ['/en', '/en/games', '/en/games/truth-or-dare', '/en/games/kings-cup',
  '/en/games/never-have-i-ever', '/en/games/most-likely-to', '/en/guides',
  '/en/blog/drinking-games-for-2', '/en/blog/drinking-games-without-cards',
  '/en/blog/how-to-choose-a-drinking-game', '/en/halloween-drinking-games'];
for (const pathname of paths) {
  try {
    const { data } = await client.urlInspection.index.inspect({
      requestBody: {siteUrl, inspectionUrl: new URL(pathname, siteUrl).href, languageCode: 'en-US'},
    });
    const index = data.inspectionResult?.indexStatusResult;
    result.inspection[pathname] = index ? {
      verdict: index.verdict, coverage: index.coverageState, indexing: index.indexingState,
      lastCrawl: index.lastCrawlTime, googleCanonical: index.googleCanonical,
    } : null;
  } catch (error) {
    result.inspection[pathname] = {status: 'request_failed', ...safeApiFailure(error)};
  }
}
writeFileSync('review.json', JSON.stringify(result));
