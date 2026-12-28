// phones drop a file now and then: try three times before giving up
export const again = async (f, n = 3) => { for (let i = 1; ; i++) try { return await f(); } catch (e) { if (i >= n) throw e instanceof Error ? e : new Error('could not load ' + (e?.target?.src || 'a file')); await new Promise(r => setTimeout(r, 350 * i * i)); } };
