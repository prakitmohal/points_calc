# Points Tracker

I hand wrote Python code 5 years ago that basically brute forced credit card combinations to answer a question: given my spend categories, and the net benefits I receive from each credit card, which ones should I actually carry? If the Amex Plat is $900/year and I get $800/year in benefits, is it worth me paying $100/year to get 5x on Airfare vs another card? I had a bunch of Excel files and while it worked it was super clunky and thought: there must be a better way.

Again I turned to my friend Codex for help and it made this webpage that let me enter all this info and then calculate it within seconds. I don't know how it works. I don't really care how it works. And and I'll let ChatGPT take it from here :) 

## Start here

Open [index.html](index.html) in a modern browser. Keep the `wallet` folder alongside `index.html`. The app runs offline without installation or a server.

Open **Optimizer** to try the sample wallet. To use a saved wallet, click **Load Wallet** at the bottom of the page and select your JSON file. Otherwise, work through the three input screens below. The starting rates, fees, and benefits are examples. Update them when your card terms change.

### 1. My Spending

Enter each category's **annual total**. The **Of which, no Amex** amount is part of that total.

| Category | Annual total | Of which, no Amex | Amex eligible |
| --- | ---: | ---: | ---: |
| Groceries | $4,000.00 | $400.00 | $3,600.00 |

The optimizer can put $3,600.00 on Amex and the remaining $400.00 on another network. You only need one grocery category.

- Add or rename categories here. They also appear in the bonus menus on **My Cards**.
- Use **Other** for purchases you don't track separately. Turning off **Include** removes that spending from the calculation. It won't move to Other automatically.
- Drag the handles to reorder categories. You can also focus a handle and use the up and down arrow keys.

### 2. My Cards

Turn on **Include** for every card you want the optimizer to consider. It can leave a card out of the winning wallet. Enter each annual fee and the personal dollar value of benefits you expect to use this year.

Click a card name to edit its issuer, network, rewards currency, and earning rates. For 4 points per dollar, enter `4`. For 3% cash back, select **Cash back** and enter `3`. Set **All other purchases** to the base rate. The optimizer uses it whenever a category has no specific bonus.

### 3. Point Values

Enter **cents per point**. For example, enter `1.7` for a point worth $0.017. A 4× bonus at that valuation gives a 6.8% return.

If a higher valuation requires a qualifying card, select the cards that unlock it and enter a fallback value. Holding any one of them in a candidate wallet unlocks the higher value for that currency. Leave the list empty to use the standard value in every wallet.

## Read the results

Open **Optimizer** after changing inputs. Use the wallet dropdown to compare up to 50 ranked combinations.

**Annual net value = rewards in dollars + annual benefits − annual fees**

Each card's fees and benefits count once. The spending table shows the winning card, points, effective return, and reward value for each portion of spending. Points are totaled by currency. Cash back appears separately. The optimizer rounds the combined rewards to cents, so adding the displayed rows can differ by a penny.

A card can be worth holding even if you never swipe it. For example, 20,000 points are worth $200.00 at 1¢ or $340.00 at 1.7¢. If holding another card unlocks that higher rate and costs $95.00 net, keeping it adds **$45.00 per year**.

### How the optimizer chooses

- It checks every nonempty combination of included cards. Six cards give 63 wallets. Each additional card roughly doubles the work.
- It assigns each portion of spending to the eligible card with the highest dollar return. Equal returns go to the first eligible card in wallet order.
- It skips wallets that cannot cover all included spending. If you see no results, check that you have included spending and a card accepted for each portion.
- It prefers fewer cards at the same net value and hides wallets that add cards to an equally valuable smaller wallet.

The model assumes you meet any minimum transaction requirements and stay within bonus caps. It doesn't track quarterly limits, enforce product restrictions, or convert cash back into points.

## Save and restore

Edits save automatically in the current browser. Switching browsers, moving the app, or clearing browser data can make those edits unavailable.

| Button | What it does |
| --- | --- |
| **Save Wallet** | Downloads the current inputs as `my-wallet.json`. Keep a copy before moving the app or trying a different setup. |
| **Load Wallet** | Validates a JSON backup and previews it before replacing the current wallet. |
| **Reset Wallet** | Restores the starting values from [defaults.js](wallet/defaults.js) after confirmation. |

The JSON file contains your spending and card settings. Keep it private. It saves inputs only. Reopen **Optimizer** to regenerate results.

## Engine tests

With Node.js installed, run `node --test wallet/engine.test.js` from the project root. The tests exercise [engine.js](wallet/engine.js) independently of the browser.

## License

Points Tracker is available under the [MIT License](LICENSE).
