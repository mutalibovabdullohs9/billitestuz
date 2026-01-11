exports.t = (key) => {
  const dict = {
    welcome: 'Xush kelibsiz',
    tests: 'Testlar',
    students: 'O‘quvchilar',
    classes: 'Sinflar',
    parents: 'Ota-onalar',
    results: 'Natijalar',
    logout: 'Chiqish'
  };
  return dict[key] || key;
};

