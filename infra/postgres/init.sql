-- Runs once, when the local Postgres volume is first created.
-- A separate database for integration tests, so `npm test` never touches development data.
CREATE DATABASE fifty_worlds_test OWNER fw;
