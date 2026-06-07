import * as AuthSession from "expo-auth-session";

export const oauthRedirectUri = AuthSession.makeRedirectUri({
  scheme: "releve"
});
