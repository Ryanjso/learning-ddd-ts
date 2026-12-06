// Listing 5-1 — A transaction script: one procedure, wrapped in a transaction.
//
// TS note: database and file I/O are asynchronous in Node, so the script is an
// `async` function and every step is awaited. The structure is otherwise the same.

export async function processNextJob(): Promise<void> {
  await DB.startTransaction();

  const job = await DB.loadNextJob();
  const json = await loadFile(job.source);
  const xml = convertJsonToXml(json);
  await writeFile(job.destination, xml.toString());
  await DB.markJobAsCompleted(job);

  await DB.commit();
}

// ---------------------------------------------------------------------------
// Supporting declarations (not in the book)

interface Job {
  source: string;
  destination: string;
}

declare const DB: {
  startTransaction(): Promise<void>;
  loadNextJob(): Promise<Job>;
  markJobAsCompleted(job: Job): Promise<void>;
  commit(): Promise<void>;
};

declare function loadFile(path: string): Promise<string>;
declare function writeFile(path: string, contents: string): Promise<void>;
declare function convertJsonToXml(json: string): { toString(): string };
