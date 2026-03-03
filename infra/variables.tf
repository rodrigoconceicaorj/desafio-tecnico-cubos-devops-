variable "db_user" {
    type = string
    description = "usuario do postgres"
    default = "admin"
}
variable "db_pass" {
    type = string
    description = "senha do postgres"
    sensitive = true
    default = "secure_p4$$w0rd"
}

variable "db_name" {
    type = string
    description = "nome do DB"
    default = "desafio"
}

variable "http_port" {
    type  = number
    description = "expor  a porta do host para o proxy"
    default = 80
}