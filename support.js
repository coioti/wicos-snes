// Local snapshots of the public donation addresses and QR images on the project site.
const supportWallets = [
  {
    "symbol": "BTC",
    "network": "Bitcoin",
    "address": "bc1qppv36w0a5l4274dd4zaff755a3xcq56cgmlymr",
    "qr": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAALkAAAC5AQAAAABc1qPxAAABvUlEQVR4nO2Yva3bMBRGz30UIHVSJqA2yAamq0ySJQzYkB0byFqSM0E2EDeQOgqw/aVwSvtVzyySx5KnOCQ//lzQxMN2eHvcD5/gHwCzmd35vLNqMLMq46g6qecUF2vwySS9wPEUXK1i3rXloOMAs7U55ffml9CcqF7qeAbcUIW4tC91PAJOCUAHXypRa8wpP5it2YTK4tJWMrNc8gJqAfPPyz3uoA93PAVI0xZMxzGBU9mDl7TPtewnrxtA0GLJpm7Mdckg6eI1TFuvHifdcMo1cyRJrADd2PpSU1b51I3q/x4wL2lPxszrAuuitZg0mJmUM3MJcGN5w0nD1I1Zl11pVV+8+loiTE5lxg13oexrjQnwaVVnzXw+joRY+CpM3VAfo7Kd8wK4tslwsTw0nU/6MpEyyd8AfBV08cm0x9ZzEXOWUW5MZ07RQnNoOXNtM8683lPe5iWUQ9RQanI5M58bsFvB/O33FDl/3YScmXdSP2uoe/CscEPOzK9WAR6LBYs1h/YFjvfBtV3WbIxV5hoOADcmNaAfs2Xb7QXgxLneWfolvlsQ8YMd7z4sgE1bzwp8ImMNZ5+fA/8d+APsUP1FtHywpQAAAABJRU5ErkJggg=="
  },
  {
    "symbol": "ETH",
    "network": "Ethereum Mainnet",
    "address": "0x06902496101F65fCC72a47b06283aC50982909c0",
    "qr": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAALkAAAC5AQAAAABc1qPxAAABxUlEQVR4nO2YQW7bMBBF31gCpB11A+oisZK79AJdGnAgOTbQ8/QGsnsR8gbUTgLk/C6CdhVnFXPRZpZ8i0cMhzMETbwbh8376/AF/gEwmdmGE1wgcjazOuOuemlkZ8tzg69N0h0cN8HVaqYBN3JtZyZrc8oB+BGWp1je1/ERuDid69zyQjPsuupqpZ9xCjnlB7NHgF9p19Yys1zyEpyAqQi1fPrm0ac7bgKktAfTCl0qVI3gJQ2Z0u4qsZ2qUL24xWZLRcjVZEqYVnRxa+Sh+e6t+7kzZZJvwJUsz1Z6YB+rkSJ8vuMmmJbWvbiV5XEqPfL5OhxSKkSXemFSmLu091Wmgnurdo0UoXpl76tXipCz2gesT9eWC8SpSPs7OG6EpGPQ6FYA/Lx1A7nSvoFppe7SyUtScMeYd57jF2uKs3VWwtYNzDnlUUp7qqMWm8yGeA/HB+DCyS/PzcnXcGhzydFbpCJUI70qpV45C87MNm5p2XJouXC1nGfeS+NUenBrZEu+qfbn9QoROPnFmnxn/hf0Wp7iMbB1x5BdTkTNznSMa9Z7XmjGDVRnDb5+aO7iuAkOZo/TwCwr42yyLpfcvj4H/jvwGzuk3yX064gdAAAAAElFTkSuQmCC"
  },
  {
    "symbol": "SOL",
    "network": "Solana",
    "address": "3bumALBqHdNUP7maXSt6ErbhWZFErCoBSxjsn5HpfHLG",
    "qr": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAM0AAADNAQAAAAAzx8nEAAACHUlEQVR4nO1YMY7bMBCcNQ1QHQ3kAfRLLKfKmwLIJ/l8wDX5UKpIegn1gpBVKIDWpJAOSOM4jaki3krSFDNY7c4uKcSNGDe3EOAJ/SdQEJENzjKWsh2KTk4iIk1+hTXZArboTWMhHpb0j+L6C3SVAiEhlv66xwGAbB7GdQ96d/osdH+0aU4Z24+HCsUvc9rHL6vI2ABQjMBVxmPYwryaBpzWkHEWOQJWX3wFIDSDyC6zDHAOX1O3JtkIs3yJmWX4ChAmC0CRHRMgK8ggGQ+GJH1lUbKxbFHnz4YigNpxQmVjyQQ9mRV+Sk1OUGSL2kFIF7FCNkgXYZLVk0k2ll65WK5RG40l/ZwN6m5+zZyNDQDVocd1L58pEo6BDp1tVhht++KA2kWEhAJmi/EYVpBRM4jdDmYy2ukfOwyazCxjLlFOgNUtPmwEuRt2A+ANoyIdYC5EH5rhgVy3gvSLo7PzsHoyJCR3pywuKrw4HFATgKJeZbTVRMlk2ZpmNnNOuV103r7Y420ovoeEogzfUEQ+guuub4wvIdkI0yD2UByzr8Qgfe0AAPFguJxoD6uMNpJeOU6oHWQulRVKFFg6xSSL0lcW2e1r2Tc6X9ll5M9du8KEvUoBvDsA1xKlP4tuH8Z1HxKRizOvUC6KX08GO26HcNp9LccX0+Q/PCqiN6f9ID8TitJ/SmP/EK5/6BSvXJTZQSow+2Yuzyu4J3QjfgN6/ILgbR0ZtgAAAABJRU5ErkJggg=="
  },
  {
    "symbol": "BNB",
    "network": "BNB Smart Chain (BEP-20)",
    "address": "0x06902496101F65fCC72a47b06283aC50982909c0",
    "qr": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAALkAAAC5AQAAAABc1qPxAAABxUlEQVR4nO2YQW7bMBBF31gCpB11A+oisZK79AJdGnAgOTbQ8/QGsnsR8gbUTgLk/C6CdhVnFXPRZpZ8i0cMhzMETbwbh8376/AF/gEwmdmGE1wgcjazOuOuemlkZ8tzg69N0h0cN8HVaqYBN3JtZyZrc8oB+BGWp1je1/ERuDid69zyQjPsuupqpZ9xCjnlB7NHgF9p19Yys1zyEpyAqQi1fPrm0ac7bgKktAfTCl0qVI3gJQ2Z0u4qsZ2qUL24xWZLRcjVZEqYVnRxa+Sh+e6t+7kzZZJvwJUsz1Z6YB+rkSJ8vuMmmJbWvbiV5XEqPfL5OhxSKkSXemFSmLu091Wmgnurdo0UoXpl76tXipCz2gesT9eWC8SpSPs7OG6EpGPQ6FYA/Lx1A7nSvoFppe7SyUtScMeYd57jF2uKs3VWwtYNzDnlUUp7qqMWm8yGeA/HB+DCyS/PzcnXcGhzydFbpCJUI70qpV45C87MNm5p2XJouXC1nGfeS+NUenBrZEu+qfbn9QoROPnFmnxn/hf0Wp7iMbB1x5BdTkTNznSMa9Z7XmjGDVRnDb5+aO7iuAkOZo/TwCwr42yyLpfcvj4H/jvwGzuk3yX064gdAAAAAElFTkSuQmCC"
  }
];

function showSupport() {
  panel("Apoiar o projeto");
  const box = node("div", "", content, "support");
  node("p", "O WICOS SNES é gratuito. Se quiser apoiar o desenvolvimento, escolha uma moeda.", box);
  const choices = node("div", "", box, "coins");
  const details = node("div", "", box, "payment");
  const buttons = supportWallets.map((wallet) =>
    action(wallet.symbol, () => selectWallet(wallet), choices)
  );

  function selectWallet(wallet) {
    buttons.forEach((button, i) =>
      button.setAttribute("aria-pressed", String(supportWallets[i] === wallet))
    );
    const { symbol, network, address, qr } = wallet;
    details.replaceChildren();
    const image = node("img", "", details);
    image.src = qr;
    image.alt = "QR Code de " + symbol + " na rede " + network;
    const info = node("div", "", details);
    node("strong", "Envie apenas " + symbol, info);
    node("div", "Rede " + network, info, "network");
    const field = node("code", address, info);
    field.dir = "ltr";
    const copy = action("Copiar endereço", async () => {
      try {
        await navigator.clipboard.writeText(address);
        status.textContent = "Endereço de " + symbol + " copiado!";
      } catch {
        window.getSelection().selectAllChildren(field);
        status.textContent = "Pressione Ctrl+C para copiar.";
      }
    }, info);
    copy.className = "copy-address";
    const status = node("small", "", info);
    status.setAttribute("role", "status");
  }
  selectWallet(supportWallets[0]);
  node("p", "O QR Code contém só o endereço. Confira a rede e o endereço na sua carteira. ETH e BNB usam o mesmo endereço em redes diferentes.", box);
  officialButton(box, "support", "Apoiar pelo site", "heart");
  icons();
  action("← Voltar às configurações", () => {
    settings();
    by("support").focus();
  }, box);
  modal.scrollTop = 0;
  buttons[0].focus();
}
