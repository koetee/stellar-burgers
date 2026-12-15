const orderNumberLength = 6;

export const formatOrderNumber = (number: number): string =>
  String(number).padStart(orderNumberLength, '0');
