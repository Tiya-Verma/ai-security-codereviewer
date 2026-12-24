import { parse } from '../data/load';
import { Run } from '../data/schema';
import { readRealRun } from './realRuns';

export const DIFF_RUN = 'results-v0.1.0-diff-20261117T121706.json';
export const FILE_RUN = 'results-v0.1.0-file-20261117T122127.json';
export const OLD_RUN = 'results-v0.1.0-2026-11-16.json';
export const realRun = (file: string) => parse(Run, readRealRun(file), file).data;
