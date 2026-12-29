// Moving pictures of the geotechnical courses, drawn by course.js. Everything shown is computed here from the
// mechanics named above each scene; movements are enlarged so that they can be seen.
window.courseScenes = ({ NAVY, ORANGE, PALE, GREY, INK, TAU, clamp, ease, line, dot, text, arrow, curve }) => {
  const SOIL = '#e3dfc2', DARK = '#cfc9a4', PAPER = [244, 243, 227], BLUE = [15, 15, 112];
  const tone = (v) => { v = clamp(v); return PAPER.map((p, i) => Math.round(p + (BLUE[i] - p) * v)); };   // paper to navy
  const css = (v) => `rgb(${tone(v)})`;
  const shape = (c, pts, color) => { c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); c.closePath(); c.fillStyle = color; c.fill(); };
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  // A symbol with a subscript, then the rest of the expression
  const sub = (c, a, b, rest, x, y, z, color = INK) => {
    const w = text(c, a, x, y, { size: z, italic: true, color }), v = text(c, b, x + w + 1, y + 0.25 * z, { size: 0.7 * z, color });
    return w + v + 2 + text(c, rest, x + w + v + 2, y, { size: z, color });
  };

  // Cone resistance of a layered ground. Sand: Jamiolkowski et al. (2003), from relative density and mean effective stress.
  // Clay: total overburden stress plus 14 times the undrained strength. The cone senses the ground within about 0.4 m.
  const layers = [[0, 5, 'Sand', 0.45], [5, 12, 'Clay', 0.25], [12, 17, 'Sand', 0.7], [17, 20.5, 'Clay', 0.7]];
  const cone = { length: 7, start() {
    const raw = (z) => {
      const total = 18 * z, eff = Math.max(4, total - 9.81 * Math.max(0, z - 1)), [, , kind, v] = layers.find((l) => z < l[1]) || layers[3];
      if (kind === 'Clay') return (total + 14 * v * eff) / 1000;
      return 2.494 * Math.pow(eff * 0.64 / 100, 0.46) * Math.exp(2.96 * v) * (1 + 0.05 * Math.sin(9 * z) + 0.04 * Math.sin(23 * z + 1));
    };
    this.q = curve((z) => { let a = 0, b = 0; for (let d = -1.2; d <= 1.2; d += 0.1) if (z + d >= 0) { const w = Math.exp(-Math.abs(d) / 0.4); a += w * raw(z + d); b += w; } return [z, a / b]; }, 0, 19, 0.1);
  }, draw(c, s, k) {
    const Y = (z) => 26 + 11 * z, n = Math.round(ease((s - 0.4) / 5.8) * (this.q.length - 1)), z = this.q[n][0], X = (q) => 246 + 8.6 * q, x = 112;
    for (const [a, b, kind] of layers) { c.fillStyle = kind === 'Sand' ? SOIL : DARK; c.fillRect(14, Y(a), 196, Y(b) - Y(a)); text(c, kind, 26, Y((a + b) / 2) + 5, { size: 15 * k }); }
    line(c, [[14, Y(0)], [210, Y(0)]], INK, 1.5);
    c.fillStyle = NAVY; c.fillRect(x - 6, 4, 12, Math.max(0, Y(z) - 14)); shape(c, [[x - 6, Y(z) - 10.4], [x + 6, Y(z) - 10.4], [x, Y(z)]], ORANGE);
    line(c, [[246, Y(0)], [246, Y(20.5)]], GREY, 1); line(c, [[246, Y(0)], [430, Y(0)]], GREY, 1);
    text(c, 'Cone resistance', 430, 18, { size: 14 * k, align: 'right' });
    for (const l of layers.slice(0, 3)) line(c, [[214, Y(l[1])], [430, Y(l[1])]], GREY, 0.8, [2, 4]);
    line(c, this.q.slice(0, n + 1).map(([a, q]) => [X(q), Y(a)]), NAVY); dot(c, X(this.q[n][1]), Y(z), 5);
  } };

  // A rigid, rough strip footing pushed into undrained clay: plane-strain, elastic–perfectly plastic finite elements with G = 50 su,
  // computed beforehand (about 5000 unknowns). The limit load, 5.24 su, is 2% above the exact (2 + π) su. `w` is the settlement as a part
  // of its final value of 0.2 widths and `q` the load as a part of the limit load; `m` holds four displacement modes at points one
  // sixteenth of a width apart and `a` their amounts at each settlement. Movements are to scale. Color shows the shear strain.
  const FEM = {w:[0.0,0.025,0.05,0.075,0.1,0.125,0.15,0.175,0.2,0.225,0.25,0.275,0.3,0.325,0.35,0.375,0.4,0.43,0.46,0.49,0.52,0.55,0.58,0.61,0.64,0.67,0.7,0.73,0.76,0.79,0.82,0.85,0.88,0.91,0.94,0.97,1.0],q:[0.0,0.1621,0.3208,0.472,0.6059,0.6818,0.7311,0.7693,0.8006,0.827,0.8499,0.87,0.8878,0.9036,0.9177,0.9304,0.9418,0.9541,0.965,0.9747,0.9834,0.9911,0.9976,0.9986,0.9991,0.9993,0.9995,0.9996,0.9997,0.9997,0.9998,0.9998,0.9999,0.9999,0.9999,1.0,1.0],a:[[0.0,0.0,0.0,0.0],[-0.0261,-0.0164,-0.0069,-0.0031],[-0.0521,-0.0324,-0.0136,-0.0063],[-0.0778,-0.0475,-0.0197,-0.0093],[-0.1032,-0.0602,-0.0245,-0.0115],[-0.1293,-0.0664,-0.0256,-0.0097],[-0.156,-0.0705,-0.0248,-0.0064],[-0.1827,-0.0738,-0.023,-0.0029],[-0.2094,-0.0767,-0.0207,0.0004],[-0.2359,-0.0792,-0.0182,0.0032],[-0.2624,-0.0812,-0.0154,0.0054],[-0.2887,-0.0829,-0.0124,0.0071],[-0.3148,-0.0841,-0.0094,0.0081],[-0.3407,-0.0848,-0.0064,0.0085],[-0.3664,-0.0852,-0.0034,0.0083],[-0.3919,-0.0851,-0.0004,0.0077],[-0.4173,-0.0845,0.0025,0.0067],[-0.4475,-0.0834,0.0059,0.005],[-0.4775,-0.0817,0.0093,0.003],[-0.5072,-0.0795,0.0124,0.0007],[-0.5368,-0.0767,0.0155,-0.0017],[-0.5662,-0.0734,0.0183,-0.0041],[-0.5952,-0.0688,0.0205,-0.0063],[-0.6225,-0.0558,0.0186,-0.0061],[-0.6495,-0.0417,0.0161,-0.0055],[-0.6765,-0.0273,0.0135,-0.0048],[-0.7035,-0.0128,0.0108,-0.0041],[-0.7305,0.0018,0.0081,-0.0034],[-0.7575,0.0164,0.0053,-0.0026],[-0.7845,0.031,0.0025,-0.0018],[-0.8114,0.0457,-0.0003,-0.0011],[-0.8384,0.0604,-0.0031,-0.0003],[-0.8654,0.0751,-0.0059,0.0005],[-0.8924,0.0898,-0.0087,0.0013],[-0.9194,0.1045,-0.0116,0.0021],[-0.9463,0.1192,-0.0144,0.0029],[-0.9733,0.1339,-0.0172,0.0037]],m:['gAgAgAgAgAgAgAgAgAgAgAgAgAgAgAgAgAgAgAgAgAgAgAf+f8f6f3ftfZdVcBcXdfeLeaemexe7fEfLfRfXfbffgAf8f3fzfue4dHapZRZYaqcPc5dRdmd5eJeYekeve3e/gAf5fyfoegchaOYkXcXNYNaJbhcFckc+dVdpd6eJeVeggAf2fpencQZxXuWnVyVbWJYIaObBbocIclc9dTdld1eDgAfxe7cEZBW8VnU4UXUFUnWYZCaIa2bbb7cXcwdFdYdogAfdb6X9VyUlTzTcTPTITlVIYDZbaPa2bYb3cScpc+dRgAblWGUGTMSvSfSbSdSgS9UXXVY7Zzaba9bdb5cScoc8gAS/SKR+R4R3R5R/SISQSuUEXAYqZiaIaqbKbmb/cWcrV7U7ThS1SgSWSRSTSXSdS6URXGYoZbZ/aea8bYbxcIcdWIV9VRUUToTNS7S0SyS0TUUxXcYvZbZ7aYa1bPbob+cTWNWFV7VdU0UPTyTiTYTXT9VkX+Y8ZhZ9aYaybLbib4cMWTWNWIV+VoVJUqUUUDUEU3WnYjZNZqaDaaaybJbfb0cHWZWVWRWNWFVzVbVDUxU+WAXtZEZgZ2aLaga1bKbfbycEWfWcWaWXWVWPWFVuViWEXUYyZiZyaEaVaoa6bNbgbycDWlWkWiWgWfWdWaWTWkXdYnZhZ4aEaSahaxbBbSbjb0cEWsWrWqWqWpWpWrXDX1YyZlaBaLaVahata7bKbZbob3cGWzWzWzWzWzW8XPYGZCZyaMaXadalava6bFbSbgbtb7cIW6W7W7W8XFXgYNZOZ+aYajaoata0a8bGbQbbbnbzcAcMXCXDXFXMXnYZZZaJagaqawa1a7bBbJbRbabkbvb6cFcQXJXLXRXsYjZhaXapawa2a7bAbHbNbUbcbkbtb2cAcLcVXRXZX3YuZqaWava2a7a/bEbKbQbXbeblbtb1b+cHcQcaXfX/Y3Zzadaza8bAbEbJbObTbZbfbmbtb1b8cFcNcWceYEY9Z7ama6bCbFbJbNbRbWbbbhbnbub0b8cDcLcTcbcjZDaDawbCbJbLbObRbVbabebjbpbvb1b7cCcJcRcYcgcnaNa6bLbPbRbUbWbabdbhbmbrbwb2b8cCcIcPcWcdckcrbFbTbWbXbZbcbebhblbpbtbyb3b8cCcIcOcVcbcicpcvbZbdbebfbhbjbmbpbsbwb0b5b+cDcIcOcUcacgcmctczblblbmbnbpbrbtbwbzb3b7b/cEcJcOcTcZcfclcrcxc3btbtbubvbwbyb0b3b6b+cCcGcKcPcUcZceckcpcvc0c6b1b1b1b2b3b5b7b+cBcEcIcMcQcUcZcecjcoctczc4c+ABAEAJAPAYAjAuCPF4J+NRPXRHSnT9VIWKXEX4YkZMZvABAEAJAQAYAsBNDfGvKKNOPmRUSyUFVOWPXJX7YnZOZxABAEAJARAeBcDVGMIcK6NnQIR7TQUeVjWgXWYGYwZWZ4ABAEAKAXBfDqGcIxKrMoOzRCS2UDVIWFW8XtYZZBZkaFABAEAPBNDsGsJhLhNMOvQZSOT6U+V5WtXdYJYxZVZ2aUABAGA1DsHZKdM0OmQBROScTyVJWDWzXeYGYrZOZuaLamABAVDtIoMLOsQpSATCT4UsVkWiXPXzYUY1ZTZwaLaka8ABD5LQPdR9TlUxVjWJWnXDXhYDYfY4ZPZnZ+aUaqa/bTABUvYCY/ZSZYZZZaZbZcZeZhZmZwZ8aJaYaoa5bLbbbslKjzhKfWePdec4cdcHb2bkbRa/a5a7bBbKbUbgbsb5cFlPlHkXi7higaffe0eRd0dVcxcNb8b2b1b4b9cEcMcVcelXlRlEkfjiifhggtgCfbevd7dJcycocjchciclcpcvc1ldlXlOlAkgjyi8iJhbgsfzewd3dgdTdLdGdEdDdFdIdMlilblTlKk6kfj6jMiehmgffTedeHd5dvdndidfdfdfdhlllelWlNlEk2kij/jRiMg3fpe9eqebePeGd/d6d3d2d1lmlflYlPlGk7kvkUjaiGgyf1fXfGe3eqefeXeReMeKeIlnlglYlQlHk8kukFi8hrgpgCftfcfNfAe1eselegeceZlnlglYlQlGkzkVjUiKhOgmgPf+fufgfTfIe/e3exeseplnlflXlOk8kYjgiVhdg7gngZgKf8fvfjfYfPfGfAe7e2lllelVlGkhjmichjhFg1gqgegTgGf6fvflfcfUfNfHfDlklclPksjrikhlhNg/g1grghgXgNgDf5fwfnfffYfSfNlglTkvjuioh1hUhIg+g1grgigZgRgIf/f3fvfofhfbfWlVkzjzith8hfhPhGg9g1gsgkgbgTgLgEf8f1fufofjfek2j4iyiAhlhXhOhGg9g1gtglgdgVgOgHgAf6f0fufpfkkAi3iEhrhfhWhOhGg+g2gugmgfgYgRgKgEf+f4fzfufqi9iHhwhlhdhVhOhGg+g3gvgoghgagUgOgIgCf9f4fzfwiLh2hthlhdhVhOhGg/g4gxgqgjgdgXgRgLgGgBf8f4f0h/h0hshlhdhWhPhHhAg5gzgsgmgggagUgPgKgFgBf9f5h8h0hshlhehWhPhIhCg7g1gugogigdgXgSgNgJgFgBf9h8h0hthmhehXhRhKhDg9g3gxgrglgggagWgRgNgJgFgCh8h1hthmhfhZhShLhFg/g5gzgtgogjgegZgVgQgMgJgG','gAgAgAgAgAgAgAgAgAgAgAgAgAgAgAgAgAgAgAgAgAgAgAf7f0fvfsgPhdpXsfoKhjeeeReXefemese0e5e9fDfIgAf1fqfdfeiipNwhyKtslkeKcrc0dCdQdcdod0d9eHeRgAfvfcfcjQphv1yUy0wPphgVbmbgbucBcTcjc0dDdRdegAfofXiapmvqy/y9y0xnsljLbKabaja6bQblb4cMcecvgAfehPpwwmzFzIymyRxyuamSbjZrZlZ9aWaubFbcbxcFgAf3qAx8zZzGyryExuxfvOojchZQY2ZNZnaBaaaybKbhgAqb0Ez8zOynyIxrxYxPvkp2dhZHYXYrZFZfZ5aSarbCgA0xz7zGylyLx0xfxOxGvnqPeAZCYFYVYtZGZfZ4aRapt6uaxGxqxmxaxNxAw0wtvGpjdkYzX3YFYcYzZMZkZ9aVtJrjscuevpwKwawZwXwSuRoCcgYlX0YAYTYoY/ZWZtaEtDrsqyrbs2uDu5vQvivcsslebCYTXyX9YOYhY2ZLZhZ3tBr1qxqPqyr4tDt0ubt+qGiAZoYEXyX8YMYdYwZEZYZts/r8q+qIp2qUrQsRs6rdmVeTYlX4XzX8YKYaYsY+ZRZls+sDrKqXprpapoqwrEoBhvawX4XxX0X9YKYYYoY6ZMZes+sIrUqkp6pcpIpQnfixc9YxXtXuX0X+YKYYYnY3ZIZZs/sOrdqwqIpgozmligdpZtX4XoXtX0X+YKYXYlY0ZEZVtAsTrmq7qPo9m+icdnZ/YDXkXmXsX1X/YKYXYkYyZBZRtBsXrurApvnGjJd1aFYKXjXhXlXtX2X/YKYWYjYxY/ZNtDscrwqmn5jjeIaQYcXyXnXkXnXuX2YAYLYWYjYvY9ZLtGshrgo1j/e0aSYyYMX8XzXtXtXxX4YBYMYXYiYuY7ZItKsDpOkZfRbjZUYuYYYKYAX6X3X5X+YFYOYYYiYuY6ZGsqpsk4fwcIaJZOY3YlYXYNYGYDYDYGYLYSYaYkYuY5ZFqUldgQchapZzZYZEYzYlYaYTYOYNYPYSYXYeYmYwY6ZFmEgrc1bBaSZ5ZjZQZAYyYnYfYaYYYYYaYeYkYrYzY8ZGg9dEbXawaYaDZuZcZNY/Y0YsYmYjYiYjYmYqYwY3Y/ZIdObtbMa2ahaMZ5ZoZYZLZAY4YxYuYsYsYuYxY2Y8ZDZKcObpbSa9aoaVaDZyZkZXZMZDY9Y4Y2Y1Y2Y5Y8ZBZHZOcBbrbXbDawaeaMZ9ZvZiZYZPZIZDZAY/Y/ZAZDZIZNZTcDbvbcbJa3amaWaHZ5ZtZjZaZTZOZKZIZIZJZLZOZTZYcGbzbhbQa/auaeaQaDZ3ZtZlZdZYZUZSZRZRZSZVZZZdlvl3mEmYmvnInjilWLKtFNGHH/JvLVM1OQPjQuR1S3T0lvl3mEmXmxmolreKUmMeHpGlIRJ9LjNBOZPrQ3R8S8T4lvl3mFmYmkj5dwWZTRP1LqIpI/KqMKNiO1QDRNSPTMUElvl4mGmKjAdCWGTpS6RjO4LyKoL3NLOcPnQuRxSuTmUblvl5l/jcckWLSPSRStSoROOmMpNVOaPhQjRhScTTUFU1lvl5kScSUzRsRtSJSxTLSpQ7O+PHP5QyRoSdTPT+UqVUlvlecITGQ/ROR7SjTMTsTnSqRLRARfSKS0TeUGUtVSV1lvcAQuQVRLSES3TUTxUIUMTzS+SzTFThT/UeU8VbV6WXlvQfRjR2SMShS2TFTWTnT3UFULUQUdUvVEVbVyWKWhW5ABD9KxOSP8Q5RkSCSbSyTTUIVEVfVrV1WCWRWhWzXGXZCWCTEXIWLkNxPVQRQ9RjSeUAVyWeWqWwW3XBXMXaXoX3D3DxD2FSH2KYMjOAPFQHRuUJWnXWXgXiXmXsXzX9YIYUFIFEE6FCGKH/KELzNKOxRSUrXgYGYMYLYNYRYWYdYlYvGPGMGCF2GBG4IUJ/LoOHRuVxYWYsYuYtYuYwY0Y5ZAZHHQHNHEG4GrGwHMIiKhOLS9XSZFZKZKZKZLZNZQZUZZZfIHIFH9HyHlHbHWIVLnQoVlYuZgZgZgZiZjZlZmZqZuZzI6I3IwImIZIUIaKqPRURX+ZmZ1Z2Z3Z4Z5Z6Z7Z+aCaGJoJlJfJWJQJ3LTPbUGXrZlaHaKaMaNaNaOaOaQaSaVaZKTKQKKKIKrMuQLVCYZaCafahagahaiaiaiajakamapasK7K4K4LUNcRSWKZma9bObGa+a6a4a4a3a3a4a5a6a9bALgLfL0N3SQW+a+b+cFb7bubjbYbTbPbObNbNbNbPbRbTMKMlOxTNX5bFcyc2ctcgcUcIb9b0btboblbkbkbkbmboNcPkT8YrbzdPdodddRdEc3crcgcWcNcHcCb+b8b8b8b+QRUkZWcld7eQeKd+dydldZdMdBc3cucmcgcbcYcWcVcVU6aBdWeoe3eyeoeceQeEd4dsdhdWdNdFc+c4czcwcuctaheEfSfbfVfMfDe4eteheVeKd+d0dqdidadUdOdKdHdFewf1f6f1fuflfcfSfHe8exeleaeQeGd9d1dudodjdfdcgIgTgRgLgEf8f0fqfffVfKe/e0eqegeXeOeHeAd7d2dygtgrgmghgagSgKgAf2fsfhfXfMfCe4evemefeYeSeMeIhCg/g6g0gugmgegVgMgCf3ftfjfZfPfGe9e1eueneiedhVhRhNhHhBg6gygpgggWgMgCf4fuflfbfTfLfDe8e2ex','gAgAgAgAgAgAgAgAgAgAgAgAgAgAgAgAgAgAgAgAgAgAgAgBf6fsfaeZciTNSRa6kjnMlqkgjni5iUh2hghOg/g1gAgBfxfYeiaZSbMgOeXijZr9rCoxnBlqkjjri9ibiAhrgAf9fiedZSS7ONOoQjVpfarVvEsZqDoImmlXkWjmjAiigAf3e9aYTHPBPARQSYUcbrogxovbswqZofm9lskvj+jYgAfscOTgPpQfStTeTgT1Yij+yNxmvAsVqKoZm9l1k7kMgAeqUMRHTHUNT/T7TiTUWXgAxLy8wwt8rmproGm1lyk6gAV/UGWZV2U4UATmTNS2VCddvuzrx/vKsvqtpBnomcldgAapY2XRV6U1UATbS/SjUacau60Cytv8tfrapqoNm+l7dvYfVAUUTtTDSbR+RnRUThcAuezqyjwAttruqAojnSmLezazVpSTRJQqQRQGP4P0S9czu1zBx8vptirqp/ojnRmJeobDXlTmQrPIObOROGOeTMe/vdyDw5u3s9rPproSnDl8eUbBYFVFR4PUNkM/MmN7U3idvswsvetvsEqhpFnzmolkd+a5YGVqTDQXN5MhMFPSYhmOvLvDt3sZq+pnoVnJmDlDdlarYBVpTpRjPIMtMkSedwpuuDtQsKq9pwolncmXlXkcdIaYX0VhTiRwQFOmRUZnjzq3sMrYqdpdocnbmbldkjjscoaAXkVWTXR6Q9TVZYhPntqgqZpqo3oAnImQlYkhjsi5cHZlXPVFTXTLUna3hwm6pZpjo3oKnbmql5lHkVjkiziFbiZHW2U/UhW2bwjKn+pzpkomntm7mMlekwkDjVioh8hRa6YlWkVzYHdhk1plq4qWpIn8m4l/lMkdjwjFiahwhHgfaQYAW7ZKfUmFrvsSrVp/orndmVlVkdjqi7iPhlg9gWfxZfYkbChFntr6tjsbrBpmoRnCl6k4j8jFiThlg6gSfsfJZ/cpinpMtPubtwsMqspQn7mrlikfjhiph0hEgYfvfJemdxj5qnu0v1vAtdr3qXo8nnmYlNkKjLiRhbgqf8fTeteKk0r8waxXwVuvtFriqEoqnWmGk8j4i5h+hHgVfme8eWdztMx5yzxnv+uVsurOpxoZnGl3ktjpiphug3gEfVereEdgzOz/yvxGvft7sYq6pgoKm4lqkhjdidhigqf3fIedd2dS0hzkyFwjvBthsCqnpQn8mrlfkWjTiUhYghfue+eTdrdH0Oy5xdwAuktIrtqVpAnumglUkNjLiMhRgafne3eMdkc/zeyLw1veuGsurXqDoxnhmVlLkFjEiGhLgUfheyeGdfc6yrxewOu8tosVrCpxohnUmKlDj+i+iBhHgRfeeueDdbc2ZUZaZiZ1aZbScbks0T/N//4Xxissowlji8g2fLd2cwb3ZUZaZkZ6adcBeypAzl6M7R3gxIsVoelWi0gwfEdxcsbyZUZbZqaDa9fVnuuPuZv0ytzvv3rSnskyiagbezdjcebjZUZeZzaofFlUrBppnmn0qdtctGphmYjxhnfzeSdDcAbFZUZiaIdukTn/ncj7h0hrj5nmpnnTkwifgme9djcXbWacZUZqcDjYmYkDfgeLdhdtfbiplhkiisg1fMdwcebXaZZkZUaKicjxe/braVagavbNcfe1hahTgEepdTcFa+aAZLYfZUg0fJYhXNXXX0YYYxZOaEbfdPdccvbxazZ5ZFYaX1XTZURmQXRAR5SyTnUkVaWQXFX1YjY1YuYdYFXqXLWsWQV3EpCQCwGZJoMLOTQCRnTCUCUWUPUhU3VEVFU/U2UqUgUXIPIFF6EvGEIRKoMtOpQVRJQuPrQAQ1RkSFSbSpSxS4S/MJMOLuKDIzI7KELzNoPFPNNqLxMWNjOrPiQNQuRIReRxPtP5P3PSN+M4MYNLOXO4NlKlIRJVK4MTNcOXPHPuQQQvTATQTXTVSyRwQhQQQSO6LlHXFfHFI3KdLwM3NyOkPQP4WHWcWpWuWyWcVlUUS0OyJAEFDdFeHWJAKaLoMsNnObPLZAZYZpZ0Z8Z/Z8YTTWMGFbCJC9E9GvIUJuK/MHNHOAO1bwcMcgcwc8c3cbYKQPIQDGB9DWFFGsIKJiKyL7M8N4Oweae5fRfkfmePbSTtLcFgC5DGEaF0HLIgJxK9MENFOBO4g+hgh7iFg5c6WZNpHtE8EeFFGBHEILJUKbLgMiNfOZPQjekBkUjhfeYXPhJYG8GiG7HdICIxJnKhLdMYNTOLPBP1l4mamBiLaNRyKrIyIlI7JXJ1KTKzLZMEMzNkOWPIP4Qnn+nkjqbyTiN4KyKpK5LQLoMCMcM5NXN4OcPCPrQUQ9RmomlAdZVKPsNJMcMxNGNcNxOHOeO2PQPrQHQmRGRoSKSsmHe1WpREOwOPOfO2PKPePyQFQYQtRCRZRwSJSiS9TZT0gRXvSHQAPwQDQcQxRFRYRpR6SLScStTATTTmT7UQUmU8YrS3Q+RBRdR3SQSkS3TITXTmT1UDURUgUvU/VPVgVxWDTURxSFSoTHTiT6UOUfUvU9VKVXVjVvV6WGWTWfWsW5XHStS+TkUIUnVBVZVtV9WMWaWmWwW6XEXOXXXgXqX0X+YJTnUTU8VgV/WZWxXEXUXjXvX6YDYMYUYbYjYqYxY4ZAZIU4VlWOWyXQXqYCYUYkYyY+ZIZRZYZeZkZqZvZ0Z6Z/aFWFWyXaX9YbY1ZMZfZuZ8aHaQaYaeakaoatawa0a3a7a+','gAgAgAgAgAgAgAgAgAgAgAgAgAgAgAgAgAgAgAgAgAgAgAgRgYgYgSf+facWa1cCeZf6gSgdgxhJhdhqh6iBiBh6gAgjgugtgjewbAYhYoaXc5fVgdhDhpiQi3jZjvj6j5jtgAg1hIg4eKabXMXhZAa8c7e1gxhwipjekRk8lYlhlelOgAhIhUexZyWcVrXwaCcFdvfLhBiijqkqlkmSmzm6mzmdgAhaf3ZSU2UhWsZYb1d5fcgfhWjQkjlpmlnTn1n7nunQgAhFZCTOT0WeZbcHebgWhuiVh9jrlEmQnNn6oWoYoFnkgAYnRATlXEaGcwfAg3iYjXjbiBjRkzmHnFnxoKoPoAnggATfWSY4bEdAexgVhpitjSi4gyh0jnlMmVnLnpnwnfm9sHmxelb6cadsfJgfhrini8iNfwgvitkYlhmUmum0mmmHsBtmsgnHi4g8geg6hoiOiJg2eOfThTjAkKk/lclnlflGsct5vsvasIoVlKjyjNi1hyfldEeTgPh3i/jzkRkfkbkFswuJvzxWxGu6rlotmrk3iUe9czeAfshGiGi0jQjdjZjGs+uTvyxUyiyXwxtyq0ndjZfSdjejfzg2hniKifioijiRtIuZvzxKyYzWz/yRu6qDksgXfDfrgXg+hchxh8h/h3hltMubvxxHyOzEzxzSwMrLmDinhehjhohvh2h5h3hxhkhOtMucvvw/yGywy7xnu7rJnglIkFjmjKi2imiWiGh2hihItJucvtw6xyxyw6uusmqiovncmdllkzkIjkjEiniMhxhTtGubvrwpwyvxt4rwqfp4pjpFoUnUmWlekrj+jVixiOhrtCubvivyurswqnphpRphp2p4pcomnqmtlyk8kLjfi2iOs/ucu1torcphoMoPo1pcp1p9p0pTokntmyl5lEkSjki3tAtgsYqWobnWnFn3oqpTpsp1pwpco7oPnemql1lDkSjkr/rEpQnXmOmFmqnoodpFpfprpppapCogn4nLmclrk8kNp2oDmQlDk5lgmfnboNo0pOpdpgpVpConoGngm3mKlckunDlJj6jqkTlTmVnNn8oio9pNpTpMo+oooNnsnImfl1lJkSi4iejIkKlMmJm+nroPoqo7pEpBo3oloOnynSmtmFlciAhgiGjHkIlEl9mvnZn8oXopozozosofoLnznWm0mQlpg9hZiPjKkEk8lxmfnHnpoDoWohojofoUoEnvnVm2mVlxg1hiiWjLkAkzllmQm2nWnvoCoOoSoQoIn6nonRm1mXl1hBhtibjMj8krlZmBmlnDncnvn7oBoAn6nvnfnKmxmVl3hQh3ihjMj5kklNlzmUmxnJnbnonunvnrnhnUnCmrmSl2ZEY3YfYCXrXXXAYgdki0l/mjmXl2lQkRi5hTfhdfbaZZZEY3YfYDXpXnYFblfhi9lPmKl6lkkyjwidg2fCdDbDZHZEY3YaYGX9ZYcwhOi1jSjykrlEkTjbiWhBfcdob0aAYRZEY1YeYaaqemi7kJj8jQisiiidh1g3freVc4bVZxYQWyZEY0Yua1f0kEmUlTjziLgsfke8eUdWcPbDZ1YnXXWMVHZEY4aggymGnimKj4hhfKc9bIaCZcYtX6XEWOVZUnT7TXZEZdhJoFoLlciBe0bzZBWlUvTuTdTQS+SpSVSHSBR9R4ZEg+pNl8gnbwXgUORkPaNyMzMmNFNsOPOwPQPuQDQSQiZEYnN7KTIzIGHtHZHGG3G1HKICJTKeLaMJMyNdOQPGP5twklQJE3BCABACAcA7BiCVDaEzGaH6JSKlLzM+OGPKQLtTsyohdCR4KaFyEFDYDVD2E2GKHfIvJ9LLMZNmOzP9RDsFrzrco4iTaVSmNwKlIxILIjJbKMLAL6M7OAPIQRRZSfq3qqqlqeoqkeejYlT9QzPIOrOtOmOvPJPyQmRgSfTfUeprpipgplploZl0hCclZPXNWIVLUKTlTbTmUBUnVWWIW7ogoboboeolowo4m9j2hUfmeGcHaUZEYVYBX/YNYoZJZrnVnTnUnZngnpn2oMoUn9m5lAifgQemdcctcTcKcPcbcrmKmKmLmPmXmsnSpWroszsTqVntlajmiNhLgcf9ftflfjk7k8k9lBlVmYoKrPuBvhvYtzrmpjnzmUlHkKjbi6ihiOjnjpjrj4k7nFqGtLvRwSwSvauCseq+ploWnTmaltlGkmiOiQiZjQlmousAuKvQvovovbu9uDs+r2qupsown7nMmjgvgwhfj8nVqZs2t7uSuYubufuguQtvtAsKrQqXpiowoBfPgBidltorq3sUsts5tDtNtVtZtYtNs3sXrurBqRpio0eog4kCnDpSqjrKrVrhrvr8sIsRsUsRsIr3rdq+qYpxpIfgihlin1pHprp3qBqOqeqtq8rHrOrQrMrDq1qgqGpopIhXkSmkn5oXohooo0pDpTpjpzqBqLqQqRqOqGp5popTo8jalpm8nRnUnZninvn+oPohoxpBpNpWpbpdpapUpJo8osk/mQmZmUmWmbmkmynBnTnln2oHoVohopovoxovoqoioYlhlqlklglhlnlwl9mNmemwnDnUnknxn8oEoKoMoLoIoBlIk9k1kxkzk5lClPlelvmCmUmmm3nGnSndnlnrntnsnpkfkTkMkJkKkQkZkmk1lGlYlql8mOmemsm4nCnKnPnRnRj5jujnjljnjtj1kCkQkhkylElXlol5mImWmhmrmym2m5']};
  const footing = { length: 6.6, start() {
    const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
    this.modes = FEM.m.map((t) => range(t.length / 2).map((i) => (64 * A.indexOf(t[2 * i]) + A.indexOf(t[2 * i + 1]) - 2048) / 2047));
    this.way = [0]; for (let i = 1; i < FEM.w.length; i++) this.way.push(this.way[i - 1] + Math.hypot(FEM.w[i] - FEM.w[i - 1], 0.7 * (FEM.q[i] - FEM.q[i - 1])));
  }, draw(c, s, k) {
    const B = 116, h = B / 16, cx = 220, y0 = 108, go = this.way[this.way.length - 1] * clamp((s - 0.2) / 5.6), n = Math.max(1, this.way.findIndex((v) => v >= go - 1e-9)), f = (go - this.way[n - 1]) / (this.way[n] - this.way[n - 1]);
    const mix = (v) => v[n - 1] + f * (v[n] - v[n - 1]), w = mix(FEM.w), q = mix(FEM.q), amount = this.modes.map((_, r) => 0.2 * B * mix(FEM.a.map((v) => v[r]))), P = 31 * 22;
    const u = new Float64Array(2 * P); this.modes.forEach((m, r) => { for (let i = 0; i < 2 * P; i++) u[i] += amount[r] * m[i]; });
    const at = (g, i, j) => [cx + g * (i * h + u[i * 22 + j]), y0 + j * h + u[P + i * 22 + j]], base = [227, 223, 194], hot = [247, 143, 30];
    // Shear strain in each square, then its average at the corners
    const strain = range(30 * 21).map((m) => { const i = Math.floor(m / 21), o = i * 22 + m % 21, e = (a, b) => (u[a] - u[b]) / h, v = Math.hypot(e(o + 22, o) - e(P + o + 1, P + o), e(o + 1, o) + e(P + o + 22, P + o)); return 0.8 * clamp((v - 0.04) / 0.5); });
    const corner = range(P).map((m) => { const i = Math.floor(m / 22), j = m % 22; let t = 0, n = 0; for (const a of [i - 1, i]) for (const b of [j - 1, j]) if (a >= 0 && a < 30 && b >= 0 && b < 21) { t += strain[a * 21 + b]; n++; } return t / n; }), node = (i, j) => corner[i * 22 + j];
    c.save(); c.beginPath(); c.rect(8, 0, 424, 252); c.clip();
    for (const g of [-1, 1]) shape(c, [...range(31).map((i) => at(g, i, 0)), [cx + g * 230, 260], [cx - g, 260], [cx - g, at(g, 0, 0)[1]]], SOIL);
    for (const g of [-1, 1]) {
      for (let i = 0; i < 30; i++) for (let j = 0; j < 21; j++) {
        const t = [node(i, j), node(i + 1, j), node(i, j + 1), node(i + 1, j + 1)]; if (Math.max(...t) < 0.01) continue;
        const p = [at(g, i, j), at(g, i + 1, j), at(g, i, j + 1), at(g, i + 1, j + 1)], mid = (x, y) => [0, 1].map((m) => (1 - y) * ((1 - x) * p[0][m] + x * p[1][m]) + y * ((1 - x) * p[2][m] + x * p[3][m]));
        for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) {   // each square in nine parts, so that the color changes smoothly
          const x = (a + 0.5) / 3, y = (b + 0.5) / 3, v = (1 - y) * ((1 - x) * t[0] + x * t[1]) + y * ((1 - x) * t[2] + x * t[3]), color = `rgb(${base.map((q, m) => Math.round(q + (hot[m] - q) * v))})`;
          shape(c, [mid(a / 3, b / 3), mid((a + 1) / 3, b / 3), mid((a + 1) / 3, (b + 1) / 3), mid(a / 3, (b + 1) / 3)], color); c.strokeStyle = color; c.lineWidth = 0.7; c.stroke();
        }
      }
      line(c, range(23).map((i) => at(g, i + 8, 0)), INK, 1.5);
    }
    c.restore();
    const d = 0.2 * B * w; c.fillStyle = NAVY; c.fillRect(cx - B / 2, y0 + d - 18, B, 18);
    if (q > 0.04) arrow(c, cx, y0 + d - 32 - 48 * q, cx, y0 + d - 20, NAVY, 4);
    // Load–settlement curve, settlement downwards
    const X = (v) => 20 + 104 * v, Y = (v) => 20 + 52 * v, z = 13 * k;
    line(c, [[20, 76], [20, 20], [134, 20]], GREY, 1); line(c, [[X(1), 20], [X(1), 76]], GREY, 1, [3, 4]);
    line(c, [...range(n).map((i) => [X(FEM.q[i]), Y(FEM.w[i])]), [X(q), Y(w)]], NAVY); dot(c, X(q), Y(w), 5);
    text(c, 'Load', 134, 14, { size: z, align: 'right' }); text(c, 'Settlement', 14, 91, { size: z });
    text(c, `${Math.round(100 * q)}%`, 430, 32, { size: 20 * k, align: 'right' }); text(c, 'of capacity', 430, 32 + 19 * k, { size: z, align: 'right' });
  } };

  // Load transfer of a pile in sand, integrated upwards from the base. L = 20 m, D = 0.6 m, concrete. The shaft friction 0.3 σ'v
  // is reached at a slip of 5 mm, the base resistance of 4 MPa at a settlement of 10% of the diameter.
  const pile = { length: 6.4, start() {
    const n = 80, dz = 20 / n, per = Math.PI * 0.6, area = Math.PI * 0.09, EA = 3e7 * area; this.runs = [];
    for (let i = 0; i <= 400; i++) {
      const tip = 0.06 * Math.pow(i / 400, 3); let w = tip, Q = 4000 * area * tip / (0.02 + tip * 2 / 3); const base = Q, f = [Q], tau = [];
      for (let j = n - 1; j >= 0; j--) { const t = 0.3 * 9 * (j + 0.5) * dz * Math.min(1, w / 0.005); Q += t * per * dz; w += Q * dz / EA; f.unshift(Q); tau.unshift(t); }
      this.runs.push({ Q, base, f, tau, w });
    }
  }, at(load) { return this.runs.find((r) => r.Q >= load) || this.runs[400]; }, draw(c, s, k) {
    const top = this.runs[400].Q, load = top * ease((s - 0.1) / 5.2), r = this.at(load), Y = (i) => 62 + 160 * i / 80, sink = load > 0 ? 15 * r.w / this.runs[400].w : 0, x = 104, X = (q) => 246 + 106 * q / top;
    c.fillStyle = SOIL; c.fillRect(14, 62, 196, 197); line(c, [[14, 62], [210, 62]], INK, 1.5);
    if (load > 0) {
      for (let i = 5; i < 80; i += 9) { const l = r.tau[i] * 0.62; if (l > 3) for (const g of [-1, 1]) arrow(c, x + g * 19, Y(i) + l / 2 + 5, x + g * 19, Y(i) - l / 2 - 6, ORANGE, 2); }
      const b = 13 * r.base / this.runs[400].base; if (b > 2) for (const q of [-8, 8]) arrow(c, x + q, 226 + sink + b, x + q, 225 + sink, ORANGE, 2.4);
      if (load > 0.04 * top) arrow(c, x, 24 + sink - 22 * load / top, x, 28 + sink, NAVY, 4);
    }
    c.fillStyle = NAVY; c.fillRect(x - 11, 30 + sink, 22, 192);
    text(c, 'Axial force', 430, 54, { size: 14 * k, align: 'right' });
    line(c, [[246, 62], [246, 236]], GREY, 1); line(c, [[246, 62], [430, 62]], GREY, 1);
    for (const q of [0.25, 0.5, 0.75]) if (load > q * top) line(c, this.at(q * top).f.map((v, i) => [X(v), Y(i)]), PALE, 1.4);
    if (load > 0) {
      const pts = r.f.map((v, i) => [X(v), Y(i)]); line(c, pts, NAVY); dot(c, ...pts[80], 5);
      const share = Math.round(100 * r.base / r.Q); text(c, `Shaft ${100 - share}%`, 430, 206, { size: 15 * k, align: 'right' }); text(c, `Base ${share}%`, 430, 206 + 21 * k, { size: 15 * k, align: 'right' });
    }
  } };

  // Consolidation of 8 m of soft clay under a fill, drained at the top. Left: vertical flow only (Terzaghi, cv = 2 m²/yr).
  // Right: also radial flow to drains 1.5 m apart (Barron and Hansbo, equal strain, ch = 3 m²/yr), combined by Carrillo's rule.
  const drains = { length: 7.4, start() { this.pic = document.createElement('canvas'); this.pic.width = 208; this.pic.height = 70; }, draw(c, s, k) {
    const t = Math.pow(clamp((s - 0.7) / 5.9), 1.5), Hc = 8, re = 0.5 * 1.13 * 1.5, rw = 0.033, n = re / rw, F = n * n / (n * n - 1) * Math.log(n) - (3 * n * n - 1) / (4 * n * n);
    const modes = range(60).map((m) => (m + 0.5) * Math.PI), Tv = 2 * t / Hc / Hc, er = Math.exp(-8 * 3 * t / (4 * re * re * F));
    const Uz = 1 - modes.reduce((a, m) => a + 2 / m / m * Math.exp(-m * m * Tv), 0), U = [t ? Uz : 0, t ? 1 - (1 - Uz) * er : 0];
    const vertical = (z) => (t ? modes.reduce((a, m) => a + 2 / m * Math.sin(m * z / Hc) * Math.exp(-m * m * Tv), 0) : 1);
    const radial = (r) => (t ? Math.min(1, (re * re * Math.log(Math.max(r, rw) / rw) - (Math.max(r, rw) ** 2 - rw * rw) / 2) / (re * re * F) * er) : 1);
    const g = this.pic.getContext('2d'), im = g.createImageData(208, 70), across = range(104).map((i) => radial(Math.abs(((i + 0.5) / 26 % 1) - 0.5) * 1.5 * re / 0.75));
    for (let j = 0; j < 70; j++) { const v = vertical((j + 0.5) / 70 * Hc); for (let i = 0; i < 208; i++) im.data.set([...tone(0.85 * v * (i < 104 ? 1 : across[i - 104])), 255], 4 * (j * 208 + i)); }
    g.putImageData(im, 0, 0);
    for (const i of [0, 1]) {
      const x = i ? 224 : 8, y = 92 + 30 * U[i];
      c.drawImage(this.pic, 104 * i, 0, 104, 70, x, y, 208, 240 - y);
      c.fillStyle = DARK; c.fillRect(x, y - 30, 208, 30); line(c, [[x, y], [x + 208, y]], INK, 1);
      if (i) for (let q = 0; q < 4; q++) line(c, [[x + 26 + 52 * q, y], [x + 26 + 52 * q, 240]], ORANGE, 2.6);
      line(c, [[x, 62], [x + 208, 62]], GREY, 1, [3, 4]);
      text(c, `${i ? 'With' : 'No'} drains: ${Math.round(100 * U[i])}%`, x, 48, { size: 15 * k });
    }
    line(c, [[8, 240], [432, 240]], INK, 1.5);
    text(c, `Settlement after ${Math.round(12 * t)} months`, 8, 22, { size: 15 * k });
  } };

  // Rankine's active state behind a smooth wall that turns about its base. φ = 30°: the pressure coefficient falls from K0 = 0.50 to
  // Ka = 0.33, and the soil above a plane at 60° deforms uniformly (dilation angle 30°) while the rest stays still.
  const wall = { length: 6.4, draw(c, s, k) {
    const Hw = 160, x0 = 190, y0 = 222, m = clamp((s - 0.6) / 5) , move = 0.36 * ease(m), K = 1 / 3 + (0.5 - 1 / 3) * Math.max(0, 1 - ease(m) / 0.22) ** 2, C = 0.5, S = Math.sqrt(3) / 2;
    const at = (x, h) => { const d = Math.max(0, h * C - x * S) * move; return [x0 + x - d * S, y0 - h + d * C]; };
    c.fillStyle = SOIL; c.fillRect(8, y0, 424, 30);
    shape(c, [at(0, 0), ...range(17).map((i) => at(0, i * 10)), ...range(25).map((i) => at(i * 10.1, Hw)), [432, y0 + 1], [x0, y0 + 1]], SOIL);
    const active = ease((ease(m) - 0.16) / 0.12); c.globalAlpha = active; shape(c, [at(0, 0), at(0, Hw), at(Hw / Math.sqrt(3), Hw)], DARK); c.globalAlpha = 1;   // the failure plane forms once K reaches Ka
    line(c, curve((x) => at(x, Hw), 0, 242, 4), INK, 1.5); line(c, [[8, y0], [x0, y0]], INK, 1.5);
    if (active > 0) { c.globalAlpha = active; line(c, [at(0, 0), at(Hw / Math.sqrt(3), Hw)], ORANGE, 2.4); c.globalAlpha = 1; }
    const a = at(0, 0), b = at(0, Hw), l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [(b[1] - a[1]) / l * 16, -(b[0] - a[0]) / l * 16], top = [a[0] + (b[0] - a[0]) * 1.06, a[1] + (b[1] - a[1]) * 1.06];
    shape(c, [a, top, [top[0] + n[0], top[1] + n[1]], [a[0] + n[0], a[1] + n[1]]], NAVY);
    // Pressure on the back of the wall, drawn at right angles to it
    const on = (t, v) => [a[0] + (b[0] - a[0]) * t - n[0] / 16 * v, a[1] + (b[1] - a[1]) * t - n[1] / 16 * v], w = (q) => 180 * q;
    c.globalAlpha = 0.8; shape(c, [on(0, 0), on(1, 0), on(0, w(K))], '#c9c9e2'); c.globalAlpha = 1;
    line(c, [on(1, 0), on(0, w(0.5))], PALE, 1.4, [4, 4]); line(c, [on(1, 0), on(0, w(K))], NAVY, 2);
    for (const t of [0.05, 0.22, 0.39, 0.56, 0.73]) arrow(c, ...on(t, w(K) * (1 - t)), ...on(t, 0.5), NAVY, 1.6);
    text(c, active >= 1 ? 'Active earth pressure' : 'Earth pressure', 14, 30, { size: 15 * k }); sub(c, 'K', '', ` = ${K.toFixed(2)}`, 14, 30 + 21 * k, 15 * k);
  } };

  // Stability of a dry slope, 10 m high at 1 : 1.5, with c' = 6 kPa, φ' = 25° and 19 kN/m³: factor of safety by Bishop's simplified
  // method with 40 slices, for circles through many entry and exit points. The picture shows some of them and the lowest.
  const slope = { length: 7.6, start() {
    const ground = (x) => (x < 0 ? 0 : x > 15 ? 10 : x / 1.5), all = []; this.ground = ground;
    for (let a = -3; a <= 3; a += 0.5) for (let b = 15.5; b <= 27; b += 0.5) for (let g = 0.06; g <= 0.32; g += 0.02) {
      const ya = ground(a), yb = ground(b), L = Math.hypot(b - a, yb - ya), h = g * L, R = (L * L / 4 + h * h) / 2 / h, u = [(b - a) / L, (yb - ya) / L];
      const o = [(a + b) / 2 - u[1] * (R - h), (ya + yb) / 2 + u[0] * (R - h)], base = (x) => o[1] - Math.sqrt(R * R - (x - o[0]) ** 2), n = 40, dx = (b - a) / n; if (b > o[0] + 0.98 * R) continue;
      let drive = 0, ok = true; const parts = range(n).map((i) => { const x = a + (i + 0.5) * dx, y = base(x), t = Math.asin((x - o[0]) / R), W = 19 * dx * (ground(x) - y); if (W < -1e-6) ok = false; drive += W * Math.sin(t); return [W, t]; });
      if (!ok || drive <= 0) continue;
      const tan = Math.tan(25 * Math.PI / 180); let F = 1.3; for (let i = 0; i < 30; i++) F = parts.reduce((q, [W, t]) => q + (6 * dx + W * tan) / (Math.cos(t) + Math.sin(t) * tan / F), 0) / drive;
      all.push({ F, a, b, base });
    }
    all.sort((p, q) => p.F - q.F); this.best = all[0];
    this.trials = [...[2.3, 2.1, 1.95, 1.8, 1.7, 1.6, 1.52, 1.45].map((f, i) => { const near = all.filter((q) => Math.abs(q.F - f) < 0.02); return near[Math.floor(near.length * ((i * 0.37 + 0.2) % 1))]; }).filter(Boolean), this.best];
  }, draw(c, s, k) {
    const X = (x) => 86 + 11 * x, Y = (y) => 200 - 11 * y, n = this.trials.length, i = Math.min(n - 1, Math.floor((s - 0.5) / 0.55)), end = s > 0.5 + 0.55 * (n - 1), arc = (q) => curve((x) => [X(x), Y(q.base(x))], q.a, q.b, 0.25);
    const G = [[8, Y(0)], [X(0), Y(0)], [X(15), Y(10)], [432, Y(10)]]; shape(c, [...G, [432, 252], [8, 252]], SOIL);
    if (s < 0.5) { line(c, G, INK, 1.8); return; }
    if (end) {
      const f = this.best, e = ease((s - 0.5 - 0.55 * (n - 1)) / 1), top = [f.a, 0, 15, f.b].filter((x) => x >= f.a).sort((p, q) => p - q).map((x) => [X(x), Y(this.ground(x))]);
      c.globalAlpha = e; shape(c, [...arc(f), ...top.reverse()], DARK); for (let j = 1; j < 12; j++) { const x = f.a + (f.b - f.a) * j / 12; line(c, [[X(x), Y(this.ground(x))], [X(x), Y(f.base(x))]], GREY, 1); } c.globalAlpha = 1;
    }
    for (let j = 0; j < i; j++) line(c, arc(this.trials[j]), PALE, 1.3);
    line(c, arc(this.trials[i]), ORANGE, end ? 3 : 2); line(c, G, INK, 1.8);
    text(c, `${end ? 'Lowest factor of safety' : 'Factor of safety'}`, 16, 34, { size: 15 * k }); text(c, this.trials[i].F.toFixed(2), 16, 34 + 25 * k, { size: 20 * k, color: end ? '#b45f06' : INK });
  } };

  // A strip load on an elastic layer in plane strain (ν = 0.3), solved with four-node finite elements on three meshes.
  // Each element is colored by the vertical stress at its middle, as a fraction of the load.
  const solve = (nx, ny) => {
    const h = 12 / nx, nu = 0.3, D = [[1 - nu, nu, 0], [nu, 1 - nu, 0], [0, 0, (1 - 2 * nu) / 2]].map((r) => r.map((v) => v / (1 + nu) / (1 - 2 * nu)));
    const Bm = (r, t) => { const o = [[-1, -1], [1, -1], [1, 1], [-1, 1]], B = [[], [], []]; for (const [a, b] of o) { const x = a * (1 + b * t) / 2 / h, y = b * (1 + a * r) / 2 / h; B[0].push(x, 0); B[1].push(0, y); B[2].push(y, x); } return B; };
    const Ke = range(8).map(() => new Array(8).fill(0)), q = 1 / Math.sqrt(3);
    for (const r of [-q, q]) for (const t of [-q, q]) { const B = Bm(r, t); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) Ke[i][j] += B[a][i] * D[a][b] * B[b][j] * h * h / 4; }
    const id = (i, j) => i * (ny + 1) + j, N = 2 * (nx + 1) * (ny + 1), w = 2 * (ny + 3), K = range(N).map(() => new Float64Array(w)), f = new Float64Array(N);   // j counts upwards
    const nodes = (i, j) => [id(i, j), id(i + 1, j), id(i + 1, j + 1), id(i, j + 1)].flatMap((n) => [2 * n, 2 * n + 1]);
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const e = nodes(i, j); for (let a = 0; a < 8; a++) for (let b = 0; b < 8; b++) if (e[b] <= e[a]) K[e[a]][e[a] - e[b]] += Ke[a][b]; }
    for (let i = 0; i < nx; i++) { const x = (i + 0.5) * h; if (x > 5 && x < 7) { f[2 * id(i, ny) + 1] -= h / 2; f[2 * id(i + 1, ny) + 1] -= h / 2; } }
    for (let i = 0; i <= nx; i++) for (let j = 0; j <= ny; j++) { if (i === 0 || i === nx || j === 0) K[2 * id(i, j)][0] += 1e9; if (j === 0) K[2 * id(i, j) + 1][0] += 1e9; }
    for (let i = 0; i < N; i++) for (let d = Math.min(i, w - 1); d >= 0; d--) { const j = i - d; let v = K[i][d]; for (let m = Math.max(0, i - w + 1, j - w + 1); m < j; m++) v -= K[i][i - m] * K[j][j - m]; K[i][d] = d ? v / K[j][0] : Math.sqrt(v); }
    for (let i = 0; i < N; i++) { for (let m = Math.max(0, i - w + 1); m < i; m++) f[i] -= K[i][i - m] * f[m]; f[i] /= K[i][0]; }
    for (let i = N - 1; i >= 0; i--) { for (let m = i + 1; m < Math.min(N, i + w); m++) f[i] -= K[m][m - i] * f[m]; f[i] /= K[i][0]; }
    const B = Bm(0, 0), stress = range(nx * ny).map((n) => { const e = nodes(Math.floor(n / ny), n % ny); let v = 0; for (let a = 0; a < 3; a++) for (let b = 0; b < 8; b++) v -= D[1][a] * B[a][b] * f[e[b]]; return v; });
    return { nx, ny, h, u: f, id, stress };
  };
  const mesh = { length: 7.8, start() { this.runs = [[12, 6], [24, 12], [48, 24]].map(([a, b]) => solve(a, b)); }, draw(c, s, k) {
    const i = s < 2.4 ? 0 : s < 4.8 ? 1 : 2, r = this.runs[i], e = ease((s - 2.4 * i - 0.4) / 1.3), S = 34, amp = 11 * e, P = (a, b) => { const n = r.id(a, b); return [16 + S * (a * r.h) + amp * r.u[2 * n], 248 - S * b * r.h - amp * r.u[2 * n + 1]]; };
    for (let a = 0; a < r.nx; a++) for (let b = 0; b < r.ny; b++) {
      c.beginPath(); [P(a, b), P(a + 1, b), P(a + 1, b + 1), P(a, b + 1)].forEach((p, j) => (j ? c.lineTo(...p) : c.moveTo(...p))); c.closePath();
      c.fillStyle = css(0.04 + 0.86 * e * r.stress[a * r.ny + b]); c.fill(); c.strokeStyle = GREY; c.lineWidth = i > 1 ? 0.45 : 0.8; c.stroke();
    }
    if (e > 0.08) for (let q = 0; q < 5; q++) { const a = r.nx * 5 / 12 + q * r.nx / 24, lo = P(Math.floor(a), r.ny), hi = P(Math.ceil(a), r.ny), y = lo[1] + (hi[1] - lo[1]) * (a - Math.floor(a)); arrow(c, lo[0] + (hi[0] - lo[0]) * (a - Math.floor(a)), y - 2 - 28 * e, lo[0] + (hi[0] - lo[0]) * (a - Math.floor(a)), y - 1, ORANGE, 2); }
    text(c, 'Vertical stress', 16, 26, { size: 15 * k }); text(c, `${r.nx * r.ny} elements`, 424, 26, { size: 15 * k, align: 'right' });
  } };

  // Plane-strain compression of a specimen between rough plates: elastoplastic finite elements, computed beforehand in 32 load steps with full Newton
  // iterations. Drucker-Prager with friction hardening, M from 0.7 to 1.1, E = 9 MPa, constant lateral pressure of 100 kPa. One quarter, 6 by 10 elements,
  // mirrored. `u` holds the displacements and `k` the plastic shear strains, one byte each; `e` and `q` are the strain and deviatoric stress of one element.
  const EP = { u: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/AP8A/wD/AP8A/gD+AP4AAAAAAAAA/wD/AP8A/wD/AP4A/gD+AAAAAAAAAP8A/wD/AP8A/wD+AP4A/gAAAAAAAAD/AP8A/wD/AP8A/gD+AP4AAAAAAAAA/wD/AP8A/wD/AP8A/gD+AAAAAAAAAP8A/wD/AP8A/wD/AP4A/gAAAAAAAAD/AP8A/wD/AP8A/wD+AP4AAAAAAP8A/wD+AP4A/gD9AP0A/QD8AAAAAAD/AP8A/gD+AP4A/QD9AP0A/AAAAAAA/wD/AP4A/gD+AP0A/QD9APwBAAEAAP8A/wD+AP4A/gD9AP0A/QD8AQABAAH/Af8B/wH+Af4A/QD9AP0A/AEAAQAB/wH/Af8B/gH+Af0B/QD9APwBAAEAAf8B/wH/Af4B/gH+Af0A/QD8AAAA/wD/AP4A/gD9AP0A/AD7APsA+wAAAP8A/wD+AP4A/QD9APwA+wD7APsBAAH/Af8A/gD+AP0A/QD8APsA+wD7AQAB/wH/Af4B/gH9Af0B/AD7APsA+wEAAf8B/wH+Af4B/QH9AfwB/AD7APsBAAH/Af8B/gH+Af0B/QH8AfwA+wD7AQAB/wH/Af4B/gH9Af0B/AH8AfsA+wAAAP8A/gD+AP0A/AD7APsA+gD5APkAAAD/AP4A/gD9APwA+wD7APoA+QD5AQAB/wH+Af4B/QH8AfsA+wD6APkA+QEAAf8B/gH+Af0B/AH7AfsB+gD5APkBAAH/Af8B/gH9AfwB/AH7AfoA+QD5AgAC/wL/Av4C/QL8AfwB+wH6AfkA+QIAAv8C/wL+Av0C/AL8AvsB+gH6APkAAAD/AP4A/QD8APsA+gD5APgA+AD3AAAA/wD+AP0A/AD7APoA+QD4APgA9wEAAf8B/gH9AfwB+wH6AfkA+AD4APcBAAH/Af4B/QH8AfsB+gH5AfgA+AD3AgAC/wL+Av0C/AL7AfoB+QH5APgA9wIAAv8C/gL9AvwC+wL7AvoB+QH4APcCAAL/Av4C/QL8AvwC+wL6AvkB+AD3AAAA/wD+APwA+wD6APkA+AD3APYA9QEAAf8B/gD8APsA+gD5APgA9wD2APUBAAH/Af4B/QH7AfoB+QH4APcA9gD1AgAC/wH+Af0B+wH6AfkB+AH3APYA9QIAAv8C/gL9AvwC+gL5AfgB9wH2APUCAAL/Av4C/QL8AvsC+QL4AvcB9gD1AwAD/wP+A/0D/AP7A/oC+QL4AfcA9QAAAP8A/QD8APsA+QD4APcA9QD0APMBAAH/Af0B/AH7AfkA+AD3APUA9ADzAQAB/wH9AfwB+wH5AfgB9wH1APQA8wIAAv8C/QL8AvsC+QH4AfcB9QD0APMCAAL/Av0C/AL7AvkC+AL3AfYB9ADzAwAD/wP9A/wD+wP6A/gC9wL2AfQA8wMAA/8D/QP8A/sD+gP5A/cC9gL1APMAAAD+AP0A+wD6APgA9wD1APQA8wDxAQAB/gH9AfsB+gH4AfcA9QD0APMA8QEAAf4B/QH7AfoB+AH3AfUB9ADzAPECAAL+Av0C+wL6AvgC9wH1AfQB8wDxAwAD/gP9A/sD+gL4AvcC9gH0AfMA8QMAA/8D/QP8A/oD+QP3A/YC9AHzAPEEAAT/BP0E/AT6BPkD+AP2A/UC8wDxAAAA/gD8APoA+AD2APQA8wDxAPAA7gEAAf4B/AH6AfgB9gH0AfMA8QDwAO4CAAL+AvwC+gL4AvYB9AHzAfEA8ADuAwAD/gP8A/oD+AL2AvUC8wHxAfAA7gQABP4E/AT6A/kD9wP1AvMC8QHwAO4FAAX+BfwE+wT5BPcE9QP0AvIB8ADuBgAG/gX9BfsF+QX3BPYE9APzAvEA7gAAAP4A+wD5APYA9ADyAPAA7gDtAOsBAAH+AfsB+QH2AfQB8gHwAO4A7QDrAwAD/gP7AvkC9wL0AvIB8AHuAO0A6wQABP4E+wT5A/cD9QPyAvAB7gHtAOsFAAX+BfwF+QT3BPUD8wPxAu8B7QDrBgAG/gb8BvoF+AX1BPME8QPvAe0A6wcAB/4H/Af6BvgG9gX0BfIE8APuAOsAAAD9APoA9wD1APIA8ADtAOwA6gDoAgAC/QL6AfcB9QHyAfAB7QDsAOoA6AMAA/0D+gP4A/UC8gLwAe4B7ADqAOgFAAX9BfsE+AT1BPMD8ALuAewB6gDoBgAG/Qb7BvgF9gXzBPED7gLsAeoA6AcAB/4H+wf5B/YG9AXyBO8D7QLqAOgJAAn+CPsI+Qj3B/UG8gbwBO4D6wDoAAAA/QD5APYA8wDwAO0A6wDpAOcA5QIAAv0C+QL2AvMB8AHtAesB6QDnAOUEAAT9BPoE9gPzA/AC7gLrAekB5wDlBgAG/Qb6BfcF9ATxA+4D6wLpAecA5QcAB/0H+gf3BvQG8gXvBOwC6QHnAOUJAAn9CfoI+Aj1B/IG8AXtBOoC5wDlCgAK/Qr7CvgJ9gjzCPEH7gXsA+kA5QAAAPwA+AD1APEA7gDrAOgA5gDkAOICAAL8AvgC9QLxAu4B6wHoAeYA5ADiBQAF/AT5BPUE8gPuAusC6AHmAeQA4gcAB/wG+Qb2BvIF7wTsA+kC5gHkAOIJAAn9CPkI9gfzB/AG7QTqA+cB5ADiCwAK/Qr6CvcJ9AjxB+4G6wToAuQA4gwADP0M+gv3C/QK8gnvB+wG6QTmAOIAAAD8APcA8wDvAOwA6ADmAOMA4QDfAwAD/AP3AvMC7wLsAegB5gHjAOEA3wUABfwF+AX0BPAE7APpAuYB4wHhAN8IAAj8CPgH9AbxBe0E6QPmAuMB4QDfCgAK/Ar5CfUI8QfuBuoF5wPkAeEA3wwADP0M+Qv2CvIJ7wjsB+gF5QLhAN8OAA79DvoN9gzzC/AK7QjqB+cE4wDfAAAA+wD2APIA7QDpAOYA4wDgAN4A3AMAA/sD9gPyAu0C6QHmAeMB4ADeANwGAAb7BvcF8gXuBOoD5gLjAeAB3gDcCQAJ/An3CPMH7wbrBecD5ALhAd4A3AwADPwL+Ar0CvAI7AfoBeUD4QHeANwOAA78DfgN9QzxC+0J6gfmBeIC3wDcEAAQ/Q/5D/YO8g3vC+sJ6AflBeEA3AAAAPsA9QDwAOsA5wDjAOAA3QDbANkEAAT7A/UD8APsAucC4wHgAd0A2wDZBwAH+wf2BvEF7AToA+QC4AHeAdsA2QoACvsK9gnyCO0H6QXlBOEC3gHbANkNAA38DfcM8wvvCeoI5gbiBN4C2wDZEAAQ/A/4DvQN8AzsCugI5AbgAtwA2RIAEvwR+RH1D/EO7QzqCuYI4gXeANkAAAD5APMA7QDoAOMA3wDbANgA1gDTBQAE+gTzBO0D6APjAt8B2wHYANYA0wkACfoI9AfuBukF5ATfA9wC2AHWANMNAAz6DPUL7wrqCOUG4QTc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', us: 0.000696063, k: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQEBAAAAAAAAAAEBAQAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwMDAgIBAAAAAAMDAwICAQAAAAADAgICAgEAAAAAAgICAgIBAQAAAAICAgIBAQEBAAABAQEBAQEBAQIBBgUFBAMCAQAAAAUFBQQDAgEAAAAFBQQEAwMCAAAABAQEBAMDAwEAAAQDAwMDAwMDAQADAwMDAwMDAwQCCAgHBgUDAgAAAAgIBwYFBAIAAAAHBwcGBQQDAQAABgYGBgUFBAIAAAUFBQUFBQQEAgAFBQUEBAQEBAYDDAsKCQcFAgEAAAsLCgkHBQMBAAAKCgkIBwYEAgAACQkICAcHBgQBAAgHBwcHBwYGBAAHBgYGBgYGBggEDw4NCwkGAwEAAA4ODQsJBwQCAAANDQwLCggFAwAACwsLCgoJBwUBAAoKCQkJCQgIBQAICAgICAgICAoFExIRDgsIBAIAABIREA4LCAUCAAAQEA8ODAoHAwAADg4NDQwLCQYCAAwMDAsLCwoKBgEKCgoKCgoKCgwHFxYUEQ0JBQIAABYVExEOCgYDAAAUExIQDgwIBAEAEREQDw4NCwcDAA8ODg4NDQwMBwEMDAwMDAwMDA4IHBoYFA8LBgMAABoZFxQQDAcDAAAXFxUTEQ4KBQEAFBQTEhEPDQkDABERERAQDw8NCQIPDw4ODg4ODhAJJCMfGhQNCAMAACIhHhoVDwkEAQAeHRwZFhIMBgIAGhoZGBYUEAsEABYWFhUVFBMRCwISEhISEhISExUMLiwnIBgQCQQBACspJSAZEgsFAQAmJSMgGxYPCAIAICAfHhwZFA0FABsbGxoaGRcVDQMXFxcXFxcXFxkOOTYvJhwTCwUBADUyLSceFQ0GAgAuLSomIRoRCQMAJyYlJCEeGA8GASAgICAfHhwZDwQbGxscHBwcHB4RRUA4LSEVDAYBAD88Ni4kGQ8HAgA3NTItJx4UCgQALi0sKygjHBIHASYmJiYlJCIdEgQfHyAhISIiIiMTUUtBMyUYDgYCAEpGPzUpHBAIAgA/Pjo1LSMXCwQANTQ0Mi4pIBQIASssLCwsKichFAUjIyQmJygoJycVXldKOikaDwcCAFVRSDwuHxIIAwBJR0M9MycZDQQAPDw7OTUvJRYJATExMjMyMS0mFgUnKCkrLS4uLSwXbGNUQS4dEAcCAGFcUkQzIhMJAwBSUExFOiwcDgUAQ0NDQT01KRkJATY3ODk5NzMqGAYrLC4xMzU1MzEaenBeSDIfEQgCAG5oXEs4JRUKAwBcWlVNQTAeDwUASktLSUQ7LRsKAjw9P0BBPzkuGgYvMDM2OTs8OTYciX1oTzYhEggCAHtzZlM+KBcKAwBmZF9WRzUhEAUAUlJTUUxBMR0LAkFDRUhIRj8zHAcyNDg8QENDPzsemYtzVjokEwkDAIiAcFtDKxgLAwBwbmheTjojEQYAWVpbWlRINh8LAkZITE9QTUU3Hgc2OD1CR0pKRkAgqZl9XT4mFAkDAJWMe2NILhkMBAB6eHJnVT4mEgYBYGJkY1xOOiEMAkxOU1dYVUw7IAc6PEFITlJSTEQiuaeIZEIoFQoDAKOZhmtNMRsMBACEgn1wXUMoEgYBaGpsbGVVPyMNAlFUWV9hXVJAIgg9QEZOVVpaU0kkyraTakYpFgoDALGmkXNTNBwNBACOjYd6ZEgqEwcBb3J1dW1cQyUNAlZaYGdpZVlEJAhBREtUXWJiWk4m28SecUkrFwoDAMCznHtYNh0NBACZl5KDa0wtFAcBdnp+f3ZjRycOAltgZ29ybmBIJghESFBaZWtqYVIo7dOoeE0tGAsDAM7Bp4RdOR4NBACkopyNclEvFQcBfYKHiH9qSykOAmBlbnd7dmZNKAlHTFVhbHRzaFcp/+Ozf1EvGAsDAN3OsoxiPB8OBACuraeXelUxFgcBhYqRkohxUCsPAmVrdX+Ef21RKQlLUFpndHx8b1sr', ks: 0.000860588, e: [-0.0000, 0.0016, 0.0031, 0.0047, 0.0063, 0.0079, 0.0094, 0.0110, 0.0126, 0.0157, 0.0187, 0.0218, 0.0249, 0.0280, 0.0312, 0.0344, 0.0376, 0.0436, 0.0497, 0.0560, 0.0623, 0.0688, 0.0754, 0.0822, 0.0890, 0.0959, 0.1029, 0.1101, 0.1173, 0.1245, 0.1319, 0.1393, 0.1468], q: [0.0, 13.8, 27.6, 41.4, 55.2, 69.1, 82.9, 96.7, 108.9, 123.1, 136.2, 148.2, 159.4, 169.7, 179.2, 188.0, 196.1, 209.0, 220.2, 229.9, 238.3, 245.7, 252.0, 257.6, 262.4, 266.7, 270.5, 273.8, 276.7, 279.3, 281.5, 283.6, 285.4], first: 7 };
  const plastic = { length: 8.4, start() {
    const raw = (t) => Uint8Array.from(atob(t), (q) => q.charCodeAt(0)).buffer; this.u = new Int8Array(raw(EP.u)); this.k = new Uint8Array(raw(EP.k));
  }, draw(c, s, k) {
    const S = 98, cx = 104, bottom = 244, H = 0.85, n = EP.e.length - 1, m = n * clamp((s - 0.5) / 7.1), i = Math.min(n - 1, Math.floor(m)), f = m - i, mix = (a, b) => a + f * (b - a);
    const disp = (o) => S * EP.us * mix(this.u[154 * i + o], this.u[154 * (i + 1) + o]), sink = -disp(2 * 10 + 1), mid = bottom - H * S + sink, base = [236, 233, 212], hot = [247, 143, 30];
    const at = (gx, gy, a, b) => { const o = 2 * (a * 11 + b); return [cx + gx * (a / 12 * S + disp(o)), mid - gy * (b * 0.085 * S + disp(o + 1))]; };   // the lower plate stays, the upper one comes down
    const cell = (gx, gy, a, b) => { c.beginPath(); [at(gx, gy, a, b), at(gx, gy, a + 1, b), at(gx, gy, a + 1, b + 1), at(gx, gy, a, b + 1)].forEach((p, j) => (j ? c.lineTo(...p) : c.moveTo(...p))); c.closePath(); };
    for (const gx of [-1, 1]) for (const gy of [-1, 1]) for (let a = 0; a < 6; a++) for (let b = 0; b < 10; b++) {
      const v = Math.pow(clamp(EP.ks * mix(this.k[60 * i + 10 * a + b], this.k[60 * (i + 1) + 10 * a + b]) / 0.18), 0.8); cell(gx, gy, a, b);
      c.fillStyle = `rgb(${base.map((q, j) => Math.round(q + (hot[j] - q) * v))})`; c.fill(); c.strokeStyle = GREY; c.lineWidth = 0.7; c.stroke();
    }
    const top = mid - H * S + sink; c.fillStyle = NAVY; c.fillRect(cx - S / 2 - 12, top - 9, S + 24, 9); c.fillRect(cx - S / 2 - 12, bottom, S + 24, 9);
    if (m > 0) arrow(c, cx, top - 40, cx, top - 11, NAVY, 4);
    text(c, 'Plastic strain', 12, 20, { size: 14 * k, color: '#b45f06' });
    // Stress and strain of the marked element
    const X = (e) => 238 + 182 * e / EP.e[n], foot = bottom + 8.5, Y = (q) => foot - 0.65 * q, p = [X(mix(EP.e[i], EP.e[i + 1])), Y(mix(EP.q[i], EP.q[i + 1]))], path = [...range(i + 1).map((j) => [X(EP.e[j]), Y(EP.q[j])]), p], y = EP.first;
    line(c, [[238, 44], [238, foot], [430, foot]], GREY, 1); text(c, 'Stress', 238, 34, { size: 14 * k }); text(c, 'Strain', 430, foot - 8, { size: 14 * k, align: 'right' });
    const mark = [at(1, 1, 2, 3), at(1, 1, 3, 4)], from = [(mark[0][0] + mark[1][0]) / 2, (mark[0][1] + mark[1][1]) / 2]; line(c, [from, p], NAVY, 1.1, [3, 4]);
    cell(1, 1, 2, 3); c.strokeStyle = NAVY; c.lineWidth = 2.4; c.stroke();
    line(c, path.slice(0, y + 1), NAVY); if (path.length > y + 1) line(c, path.slice(y), ORANGE); path.slice(0, -1).forEach((q, j) => { if (j % 2 === 0) dot(c, ...q, 2.8, j > y ? ORANGE : NAVY); }); dot(c, ...p, 5.5, i >= y ? ORANGE : NAVY);
    if (i >= y) text(c, 'Yield', X(EP.e[y]) + 9, Y(EP.q[y]) + 12, { size: 14 * k });
  } };

  // Modified Cam-Clay under compression and shear at a constant ratio, integrated implicitly in five strain steps: M = 1.2, λ* = 0.12, κ* = 0.04,
  // G = 1 MPa, strain steps of 1.26% in volume and 1.68% in shear, from an isotropic, normally consolidated state at 60 kPa. p follows the logarithmic elastic law.
  const camclay = { length: 9.6, start() {
    const M = 1.2, lam = 0.12, kap = 0.04, G = 1000, dv = 0.0126, ds = 0.0168; let p = 60, q = 0, pc = 60; this.M = M; this.steps = [];
    for (let n = 0; n < 5; n++) {
      const pt = p * Math.exp(dv / kap), qt = q + 3 * G * ds;
      const state = (dl) => {   // stress for a plastic multiplier dl, with the volumetric equation solved by bisection
        let lo = -0.05, hi = 0.05; const g = (v) => { const pn = pt * Math.exp(-v / kap), c = pc * Math.exp(v / (lam - kap)); return v - dl * (2 * pn - c); };
        for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (g(m) > 0) hi = m; else lo = m; }
        const pn = pt * Math.exp(-lo / kap), c = pc * Math.exp(lo / (lam - kap)), qn = qt / (1 + 6 * G * dl / M / M); return [pn, qn, c, qn * qn / M / M + pn * (pn - c)];
      };
      let lo = 0, hi = 0.01; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (state(m)[3] > 0) lo = m; else hi = m; }
      const r = state(lo); this.steps.push({ from: [p, q], trial: [pt, qt], to: [r[0], r[1]], pc0: pc, pc: r[2] }); [p, q, pc] = r;
    }
  }, draw(c, s, k) {
    // In each step the stress first moves elastically past the yield surface; then it comes back while the surface grows out to meet it
    const X = (p) => 34 + 1.72 * p, Y = (q) => 236 - 1.72 * q, n = clamp((s - 0.5) / 8.5) * 5, i = Math.min(4, Math.floor(n)), f = Math.min(1, n - i), a = this.steps[i], mix = (u, v, t) => u.map((x, j) => x + (v[j] - x) * t), P = ([p, q]) => [X(p), Y(q)];
    const predict = ease(f / 0.3), back = ease((f - 0.4) / 0.4), pc = a.pc0 + (a.pc - a.pc0) * back, cap = (h) => curve((t) => [X(h / 2 * (1 - Math.cos(t))), Y(this.M * h / 2 * Math.sin(t))], 0, Math.PI, 0.05);
    if (back > 0) shape(c, cap(pc), f < 1 ? '#f8dcb4' : '#dcdcec'); if (f < 1) shape(c, cap(a.pc0), '#dcdcec');
    for (let j = 0; j <= i; j++) line(c, cap(this.steps[j].pc0), PALE, 1); line(c, cap(pc), NAVY, 2.6);
    line(c, [[X(0), 12], [X(0), Y(0)], [430, Y(0)]], GREY, 1); line(c, [P([0, 0]), P([104, 104 * this.M])], GREY, 1.4, [5, 5]);
    text(c, 'q', 24, 24, { size: 15 * k, italic: true, align: 'right' }); text(c, 'p′', 430, 254, { size: 15 * k, italic: true, align: 'right' });
    text(c, 'Yield surface', X(pc) + 8, 228, { size: 14 * k, color: NAVY }); text(c, 'Critical state', X(104) + 9, Y(104 * this.M) + 10, { size: 14 * k });
    if (f > 0 && f < 1) { if (f < 0.4) text(c, 'Elastic predictor', 430, 176, { size: 14 * k, align: 'right' }); else text(c, 'Plastic corrector', 430, 176, { size: 14 * k, align: 'right', color: '#b45f06' }); }
    line(c, [P(this.steps[0].from), ...this.steps.slice(0, i).map((q) => P(q.to))], ORANGE, 2);
    const from = P(a.from), trial = P(mix(a.from, a.trial, predict)), to = P(mix(a.trial, a.to, back));
    if (f < 1) { if (predict > 0.25) arrow(c, ...from, ...trial, INK, 1.8); if (back > 0.3) arrow(c, ...P(a.trial), ...to, ORANGE, 2.8); }
    this.steps.slice(0, i).forEach((q) => dot(c, ...P(q.to), 4)); dot(c, ...P(this.steps[0].from), 4); if (back >= 1) { line(c, [from, P(a.to)], ORANGE, 2); dot(c, ...P(a.to), 5); }
  } };

  // Dilatancy: the same grains packed densely and loosely, sheared under a constant vertical stress (discrete element method, course-grains.js).
  // The dense sample contracts slightly and then swells, and its stress passes a peak; the loose one shrinks and hardens. Both approach the same state.
  // The curves are idealized: smooth, with the start and the end of the computed samples, a peak of 0.72 and a critical ratio of 0.42. The stress ratio
  // is the critical one plus the rate of dilation (Taylor), so that the peak lies where the sample swells fastest.
  const dilatancy = { length: 9, start() {
    const g = this.g = window.courseGrains, raw = (t) => Uint8Array.from(atob(t), (q) => q.charCodeAt(0)).buffer, area = (h) => (g.width * h - g.solid) / g.solid;
    this.runs = g.runs.map((r) => ({ height: r.height, scale: r.scale, start: new Uint16Array(raw(r.start)), move: new Int8Array(raw(r.move)) }));
    const M = 0.42, first = this.runs.map((r) => area(r.height[0])), end = this.end = this.runs.reduce((v, r) => v + r.height.slice(-8).reduce((a, h) => a + area(h), 0) / 16, 0), total = first.map((e) => (end - e) / (1 + e));
    const a = 0.135, b = 0.055, C = (total[0] + M * b) / (a - b), D = C + M, c = -total[1] / M, x = (t) => 1 - Math.exp(-t), laws = [
      (y) => [M + C * Math.exp(-y / a) - D * Math.exp(-y / b), first[0] + (1 + first[0]) * (C * a * x(y / a) - D * b * x(y / b))], (y) => [M * x(y / c), first[1] - (1 + first[1]) * M * c * x(y / c)]];
    this.runs.forEach((r, n) => { const p = range(101).map((i) => laws[n](g.shear * i / 100)); r.stress = p.map((v) => v[0]); r.e = p.map((v) => v[1]); });
  }, draw(c, s, k) {
    const g = this.g, m = clamp((s - 0.7) / 7.6), S = 7.6, W = g.width, left = 10, at = (list) => { const v = m * (list.length - 1), i = Math.min(list.length - 2, Math.floor(v)); return list[i] + (list[i + 1] - list[i]) * (v - i); };
    const look = [[NAVY, '#cfcfe8', '#8b8bc4', NAVY], ['#c8690a', '#fbdcb3', '#f5a64c', '#b45f06']];
    this.runs.forEach((r, n) => {
      const h = at(r.height), base = n ? 252 : 118, tilt = g.shear * m * r.height[0] * S, v = m * g.frames, i = Math.min(g.frames - 1, Math.floor(v)), f = v - i, N = g.radius.length, top = base - h * S, [dark, pale, band, ink] = look[n];
      c.save(); c.beginPath(); c.moveTo(left, base); c.lineTo(left + W * S, base); c.lineTo(left + W * S + tilt, top); c.lineTo(left + tilt, top); c.closePath(); c.clip();
      for (let j = 0; j < N; j++) {
        const part = (o) => { const p = r.move[2 * (i * N + j) + o]; return r.scale * (p + (r.move[2 * ((i + 1) * N + j) + o] - p) * f); }, x0 = r.start[2 * j] / 1000, y = r.start[2 * j + 1] / 1000 * h / r.height[0] + part(1), x = x0 + part(0), R = g.radius[j] * S;
        const px = left + (((x % W) + W) % W) * S + tilt * y / h, py = base - y * S; c.fillStyle = Math.floor(x0 / W * 8) % 4 === 1 ? band : pale; c.strokeStyle = dark; c.lineWidth = 0.8;
        for (const q of [-1, 0, 1]) { const u = px + q * W * S; if (u < left - 12 || u > left + W * S + tilt + 12) continue; c.beginPath(); c.arc(u, py, R - 0.3, 0, TAU); c.fill(); c.stroke(); }
      }
      c.fillStyle = dark; for (let j = 0; j < W; j++) for (const [x, y] of [[left, base], [left + tilt, top]]) { c.beginPath(); c.arc(x + (j + 0.5) * S, y, 0.5 * S, 0, TAU); c.fill(); }   // grains glued to the plates
      c.restore();
      c.fillStyle = dark; c.fillRect(left, base, W * S, 4); c.fillRect(left + tilt, top - 4, W * S, 4);
      line(c, [[left, base - r.height[0] * S - 2], [left + W * S + 45, base - r.height[0] * S - 2]], GREY, 1, [3, 4]);
      text(c, n ? 'Loose' : 'Dense', left, n ? 144 : 17, { size: 14 * k, color: ink });
    });
    // Shear stress and void ratio against the same shear strain, each level with the lower plate beside it
    const X = (q) => 240 + 186 * q, T = (v) => 121.5 - 120 * v, Y = (e) => 255.5 - 400 * (e - 0.17), l = this.runs[0].e.length - 1;
    for (const [y0, y1, q, label] of [[24, 121.5, T(0.42), 'Shear stress'], [156, 255.5, Y(this.end), 'Void ratio']]) {
      line(c, [[X(0), y0], [X(0), y1], [430, y1]], GREY, 1); line(c, [[X(0), q], [X(1), q]], GREY, 1, [4, 4]);
      text(c, label, X(0), y0 - 7, { size: 13 * k }); text(c, 'Shear strain', 430, y1 - 7, { size: 13 * k, align: 'right' });
    }
    for (const y of [T(0.42) + 10 + 8 * k, Y(this.end) - 10.5]) text(c, 'Critical state', X(1), y, { size: 11.5 * k, align: 'right', color: '#66665a' });
    for (const [key, V] of [['stress', T], ['e', Y]]) this.runs.forEach((r, n) => {
      const p = []; for (let i = 0; i <= Math.floor(m * l); i++) p.push([X(i / l), V(r[key][i])]); const q = [X(m), V(at(r[key]))]; line(c, [...p, q], look[n][0], 2.4); dot(c, ...q, 4.5, look[n][0]);
    });
  } };

  // Mandel's problem: a saturated elastic block between rigid plates under a constant force, draining at its sides.
  // Closed-form solution with ν = 0.2 and incompressible water and grains (νu = 0.5). Pressure as a fraction of its initial value.
  const mandel = { length: 8, nu: 0.2, start() {
    const g = (b) => Math.sin(b) - (1 - this.nu) / (0.5 - this.nu) * b * Math.cos(b);
    this.b = range(200).map((n) => { let lo = n * Math.PI + 1e-6, hi = (n + 0.5) * Math.PI; const up = g(hi) > 0; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if ((g(m) > 0) === up) hi = m; else lo = m; } return lo; });
  }, sum(T, f) { let v = 0; for (const b of this.b) { const e = Math.exp(-b * b * T); if (e < 1e-9) break; v += f(b, Math.sin(b), Math.cos(b)) / (b - Math.sin(b) * Math.cos(b)) * e; } return v; },
  p(x, T) { return 2 * this.sum(T, (b, s, k) => s * (Math.cos(b * x) - k)); }, draw(c, s, k) {
    const lo = -3, hi = 0.6, m = clamp((s - 0.6) / 6.4), T = 10 ** (lo + (hi - lo) * m), cx = 118, cy = 130, A = 74, B = 78, F = 0.2 * ease(s / 0.5);
    // Displacements at the edges for 2G = 1: half width grows, half height shrinks, then the block narrows again as it drains
    const S = this.sum(T, (b, q, r) => q * r), wide = A * (1 + F * (this.nu + 2 * (this.sum(T, (b, q, r) => q * r) - 0.5 * S))), high = B * (1 - F * (1 - this.nu - S));
    const n = 48; for (let i = 0; i < n; i++) { const x = (i + 0.5) / n; c.fillStyle = css(0.07 + 0.66 * F / 0.2 * this.p(x, T)); for (const g of [-1, 1]) c.fillRect(cx + g * wide * x - wide / n / 2 - 0.4, cy - high, wide / n + 0.8, 2 * high); }
    line(c, [[cx - A, cy - B], [cx + A, cy - B], [cx + A, cy + B], [cx - A, cy + B], [cx - A, cy - B]], GREY, 1, [3, 4]);
    c.fillStyle = NAVY; c.fillRect(cx - 88, cy - high - 9, 176, 9); c.fillRect(cx - 88, cy + high, 176, 9);
    if (F > 0.05) { arrow(c, cx, cy - high - 41, cx, cy - high - 11, ORANGE, 3.4); arrow(c, cx, cy + high + 41, cx, cy + high + 11, ORANGE, 3.4); }
    const out = m > 0 ? Math.min(20, 3 * this.sum(T, (b, q) => b * q * q)) : 0; if (out > 1.5) for (const y of [-42, 0, 42]) for (const g of [-1, 1]) arrow(c, cx + g * (wide + 4), cy + y, cx + g * (wide + 13 + out), cy + y, PALE, 1.8);
    const X = (q) => 256 + 172 * q, Y = (v) => 222 - 128 * v;
    line(c, [[256, 40], [256, 222], [430, 222]], GREY, 1); line(c, [[256, Y(1)], [430, Y(1)]], GREY, 1, [3, 4]);
    text(c, 'Pressure at center', 252, 32, { size: 14 * k }); text(c, 'log t', 430, 222 + 7 + 11 * k, { size: 14 * k, italic: true, align: 'right' });
    const pt = (q) => [X(q), Y(this.p(0, 10 ** (lo + (hi - lo) * q)))]; if (m > 0) line(c, curve(pt, 0, m, 0.01), NAVY); if (s > 0.5) dot(c, ...pt(m), 5.5);
  } };

  return { cone, footing, pile, drains, wall, slope, mesh, plastic, camclay, dilatancy, mandel };
};
