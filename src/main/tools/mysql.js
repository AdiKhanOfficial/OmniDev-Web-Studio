/**
 * OmniDev Studio — MySQL / MariaDB tools
 *
 * Shells out to the `mysql` command-line client (ships with XAMPP, MAMP,
 * MariaDB, etc.) so no extra npm driver is required. Credentials are passed
 * per call; the agent typically reads them from the project's developer notes.
 */

const { execFile } = require('child_process');

function run(args, password) {
  return new Promise((resolve, reject) => {
    const child = execFile(process.env.MYSQL_BIN||'mysql', args, { env:{...process.env,MYSQL_PWD:String(password||'')}, windowsHide: true, timeout:30000, maxBuffer: 1024 * 1024 * 32 }, (err, stdout, stderr) => {
      if (err) {
        if (err.code === 'ENOENT') {
          return reject(new Error('The "mysql" command-line client was not found on PATH. For XAMPP add C:\\xampp\\mysql\\bin to PATH, then restart OmniDev Studio.'));
        }
        return reject(new Error((stderr || err.message).trim()));
      }
      resolve(stdout);
    });
    child.stdin.end();
  });
}

function baseArgs({ host = '127.0.0.1', port = 3306, user = 'root', password = '', database }) {
  const n=Number(port);if(!Number.isInteger(n)||n<1||n>65535)throw Error('Invalid database port');if(database&&!/^[A-Za-z0-9_$-]{1,64}$/.test(database))throw Error('Invalid database name');const args = ['--no-defaults','--binary-mode','--local-infile=0','--connect-timeout=4','--host='+String(host),'--port='+n,'--user='+String(user)];

  if (database) args.push('--database='+String(database));
  return args;
}

function parseTsv(out) {
  const lines = out.replace(/\s+$/, '').split(/\r?\n/).filter(Boolean);
  if (!lines.length) return { columns: [], rows: [] };
  const columns = lines[0].split('\t');
  const rows = lines.slice(1).map(l => {
    const cells = l.split('\t');
    const obj = {};
    columns.forEach((c, i) => { obj[c] = cells[i]; });
    return obj;
  });
  return { columns, rows };
}

module.exports = {
  mysql_query: async ({ sql, host, port, user, password, database }) => {
    if (!sql || !String(sql).trim()) throw new Error('A "sql" statement is required.');
    const args = [...baseArgs({ host, port, user, password, database }), '--batch', '-e', sql];
    const out = await run(args,password);
    const parsed = parseTsv(out);
    return { sql, row_count: parsed.rows.length, columns: parsed.columns, rows: parsed.rows };
  },

  mysql_databases: async ({ host, port, user, password } = {}) => {
    const args = [...baseArgs({ host, port, user, password }), '--batch', '-e', 'SHOW DATABASES;'];
    const out = await run(args,password);
    const parsed = parseTsv(out);
    return { databases: parsed.rows.map(r => Object.values(r)[0]) };
  },

  mysql_schema: async ({ database, table, host, port, user, password }) => {
    if (!database) throw new Error('A "database" name is required.');
    if (table) {if(typeof table!=='string'||!/^[A-Za-z0-9_$-]{1,64}$/.test(table))throw Error('Invalid table name');
      const out = await run([...baseArgs({ host, port, user, password, database }), '--batch', '-e', `DESCRIBE \`${table}\`;`],password);
      return { database, table, schema: parseTsv(out).rows };
    }
    const out = await run([...baseArgs({ host, port, user, password, database }), '--batch', '-e', 'SHOW TABLES;'],password);
    return { database, tables: parseTsv(out).rows.map(r => Object.values(r)[0]) };
  }
};
