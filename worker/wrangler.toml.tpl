name             = "kirkland-certified"
main             = "src/index.js"
compatibility_date = "2024-01-01"
account_id       = "${account_id}"
workers_dev      = true
routes           = [{ pattern = "${hostname}", custom_domain = true }]

[assets]
directory = "../public"
binding   = "ASSETS"

[vars]
APPLE_SERVICE_ID = "${apple_service_id}"
APPLE_TEAM_ID    = "${apple_team_id}"
APPLE_KEY_ID     = "${apple_key_id}"
HOSTNAME         = "${hostname}"

[[d1_databases]]
binding       = "DB"
database_name = "kirkland-certified"
database_id   = "${db_id}"
