// parameter 로 넘어온 숫자를 포맷해주는 로직
// 예) 1,500 -> 1.5K

const formatter = (num, digits) => {
  const si = [
    { value: 1, symbol: 'B' },
    { value: 1e3, symbol: 'KB' },
    { value: 1e6, symbol: 'MB' },
    { value: 1e9, symbol: 'GB' },
    { value: 1e12, symbol: 'TB' },
    { value: 1e15, symbol: 'PB' },
    { value: 1e18, symbol: 'EB' },
  ];
  const rx = /\.0+$|(\.[0-9]*[1-9])0+$/;
  let i;
  for (i = si.length - 1; i > 0; i--) {
    if (num >= si[i].value) {
      break;
    }
  }
  return (num / si[i].value).toFixed(digits).replace(rx, '$1') + ' ' + si[i].symbol;
};

export default formatter;
