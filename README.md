<!-- ak-author -->
<p align="center">
  <a href="https://eng-amer-karim.vercel.app"><img src="author.png" width="88" height="88" alt="Eng. Amer Karim"></a><br>
  <a href="https://eng-amer-karim.vercel.app"><b>Eng. Amer Karim</b> — Senior 2027 · One Day or One Day</a>
</p>

---

# Amer Karim DC Circuits Calculator

Direct-current circuits for secondary-school physics: resistors in series and parallel, Ohm's law with power, voltage and current dividers, a cell with internal resistance, the Wheatstone bridge and energy use.

## What it does

- **Series and parallel:** the equivalent resistance of any list of resistors, so the student sees that series adds up while parallel always comes out below the smallest part.
- **Ohm's law and power:** give any two of voltage, current and resistance and the third comes out, with the power and the energy in one hour.
- **Dividers:** the voltage across each of two resistors in series and the current through each of two in parallel, with the rule that the larger current goes through the smaller resistor.
- **A real cell:** the current `emf/(R+r)`, the terminal voltage `emf − I r`, the power delivered outside, the power lost inside, and the efficiency.
- **Wheatstone bridge and energy:** whether the bridge is balanced (`R1/R2 = R3/R4`) and the kilowatt hours a device uses.

## Files

| File | Purpose |
|---|---|
| `index.html` | the page (Arabic, right to left) |
| `lib.js` | the physics: resistance, Ohm, dividers, cells, bridge, energy |
| `test.js` | Node tests: known values plus 500 random cases |

## Tests

```
node test.js
```

Checks series and parallel values (including 2, 3 and 6 ohms in parallel giving 1 ohm), all three directions of Ohm's law, the power, a 12 V divider, a current divider, a 9 V cell with 1 ohm internal and 8 ohm external giving 1 A at 8 V at the terminals, a short circuit collapsing the terminal voltage, the Wheatstone balance, and the kilowatt hours. Then 500 random cases check that series is the sum, that parallel stays below the smallest resistor, that Ohm's law round-trips, that the dividers add back to their input and share the same voltage or current, that the external plus internal power equals `emf × I`, and that a bridge built from the other three resistors balances.

## Live

https://amerkarim114-hab.github.io/Amer-Karim-DC-Circuits-Calculator/

## Author

Amer Karim. Unofficial student tool.
