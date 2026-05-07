import { Href, Link } from "expo-router";
import { type ComponentProps } from "react";
import { Platform } from "react-native";

// Importar apenas em mobile
let openBrowserAsync: any = null;
let WebBrowserPresentationStyle: any = null;

if (Platform.OS !== 'web') {
  try {
    const WebBrowser = require('expo-web-browser');
    openBrowserAsync = WebBrowser.openBrowserAsync;
    WebBrowserPresentationStyle = WebBrowser.WebBrowserPresentationStyle;
  } catch (error) {
    console.warn('[ExternalLink] WebBrowser não disponível:', error);
  }
}

type Props = Omit<ComponentProps<typeof Link>, "href"> & { href: Href & string };

export function ExternalLink({ href, ...rest }: Props) {
  return (
    <Link
      target="_blank"
      {...rest}
      href={href}
      onPress={async (event) => {
        if (Platform.OS !== "web" && openBrowserAsync) {
          // Prevent the default behavior of linking to the default browser on native.
          event.preventDefault();
          // Open the link in an in-app browser.
          try {
            await openBrowserAsync(href, {
              presentationStyle: WebBrowserPresentationStyle?.AUTOMATIC,
            });
          } catch (error) {
            console.error('[ExternalLink] Erro ao abrir navegador:', error);
          }
        }
      }}
    />
  );
}
