terraform {
  required_version = ">= 1.5.0"

  required_providers {
    docker = {
      source  = "kreuzwerker/docker"
      version = "~> 3.0"
    }
  }
}

provider "docker" {}

resource "docker_network" "internal" {
  name     = "desafio_internal"
  internal = true
}

resource "docker_network" "external" {
  name = "desafio_external"
}

resource "docker_volume" "db_data" {
  name = "desafio_db_data"
}

resource "docker_image" "backend" {
  name = "desafio-backend:local"
  build {
    context = "${path.module}/../backend"
  }
}

resource "docker_image" "frontend" {
  name = "desafio-frontend:local"
  build {
    context = "${path.module}/../frontend"
  }
}

resource "docker_image" "proxy" {
  name = "nginx:stable-alpine"
}

resource "docker_image" "postgres" {
  name = "postgres:15.8"
}

resource "docker_container" "db" {
  name  = "desafio-db"
  image = docker_image.postgres.image_id

  restart = "always"

  env = [
    "POSTGRES_USER=${var.db_user}",
    "POSTGRES_PASSWORD=${var.db_pass}",
    "POSTGRES_DB=${var.db_name}",
  ]

  volumes {
    volume_name    = docker_volume.db_data.name
    container_path = "/var/lib/postgresql/data"
  }

  mounts {
    type      = "bind"
    source    = abspath("${path.module}/../sql/script.sql")
    target    = "/docker-entrypoint-initdb.d/script.sql"
    read_only = true
  }

  networks_advanced {
    name = docker_network.internal.name
  }
}

resource "docker_container" "backend" {
  name  = "desafio-backend"
  image = docker_image.backend.image_id

  restart = "always"

  env = [
    "PORT=3000",
    "DB_USER=${var.db_user}",
    "DB_PASS=${var.db_pass}",
    "DB_HOST=desafio-db",
    "DB_PORT=5432",
    "DB_NAME=${var.db_name}",
  ]

  networks_advanced {
    name    = docker_network.internal.name
    aliases = ["backend"]
  }

  depends_on = [docker_container.db]
}

resource "docker_container" "frontend" {
  name  = "desafio-frontend"
  image = docker_image.frontend.image_id

  restart = "always"

  networks_advanced {
    name    = docker_network.internal.name
    aliases = ["frontend"]
  }
}

resource "docker_container" "proxy" {
  name  = "desafio-proxy"
  image = docker_image.proxy.image_id

  restart = "always"

  mounts {
    type      = "bind"
    source    = abspath("${path.module}/../nginx.conf")
    target    = "/etc/nginx/nginx.conf"
    read_only = true
  }

  ports {
    internal = 80
    external = var.http_port
  }

  networks_advanced {
    name = docker_network.external.name
  }

  networks_advanced {
    name = docker_network.internal.name
  }

  depends_on = [
    docker_container.frontend,
    docker_container.backend
  ]
}