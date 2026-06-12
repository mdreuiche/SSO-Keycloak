import Keycloak from "keycloak-js";

const keycloak = new Keycloak({
  url: "http://10.10.11.38:8080",
  realm: "sso",
  clientId: "appA",
});

export default keycloak;