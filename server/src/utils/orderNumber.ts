import { CounterModel } from '../modules/orders/model.js';

export const generateOrderNumber = async (): Promise<string> => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const datePart = `${year}${month}${day}`;
  const key = `order_${datePart}`;

  const counter = await CounterModel.findOneAndUpdate(
    { key },
    { $inc: { seq: 1 } },
    { returnDocument: "after", upsert: true }
  );

  const sequence = String(counter.seq).padStart(3, '0');
  return `SON-${datePart}-${sequence}`;
};
