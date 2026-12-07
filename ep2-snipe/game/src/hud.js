// the DOM HUD lives in index.html + style.css; this keeps the numbers
export function setHud({ range, money } = {}) {
  if (range != null) document.getElementById('rangeN').textContent = String(range);
  if (money != null) document.getElementById('moneyN').textContent = String(money);
}
