Find the migration that would break your live data while your tests run, not after it ships. It
works like a fire drill for your database: the change runs against rows that are already there,
before it runs against the real ones.

`migration-preflight` replays your migrations, the scripts that change a database's structure, one
at a time against a test database that holds rows you seeded. After each one, it checks that those
rows are still there and still valid. It reads Drizzle, Prisma or plain SQL migrations, and runs on
SQLite or Postgres through a plugin.

The drill is only as good as its rows. It tests the rows you seed, not your production data, so a
case nobody seeded can still get through. The options and checks are in its reference.
