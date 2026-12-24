type ShopGuide = {
  name: string;
  title: string;
  description: string;
  introduction: string;
  sections: { heading: string; text: string }[];
};

export const shopGuides = {
  "kirana-stores": {
    name: "Kirana stores",
    title: "Billing for kirana stores | BillEasy",
    description: "See how a kirana owner can keep a product list, make clear counter bills and print on a thermal roll with BillEasy.",
    introduction: "A kirana counter can move quickly. One customer needs a packet of tea, the next asks for rice by weight, and someone else wants a copy of a bill from last week. BillEasy gives the owner one place to prepare bills and find the records later. The free workspace is designed for a shop using one counter.",
    sections: [
      {
        heading: "Set up the counter details",
        text: "Create an account with your email or phone and password. Open Bill templates and replace the starter shop name and address with the details you want customers to see. You can add a shop phone number and store your GSTIN if needed. Choose a 58mm or 80mm thermal layout for a matching roll, or A4 if you use a regular printer. Check the details before making a bill.",
      },
      {
        heading: "Keep common items ready",
        text: "Add products you sell often, such as tea, soap or packaged snacks. Give each item a clear name and unit price. For goods sold by weight, choose a sensible default quantity and adjust the quantity when making the bill. Use names that distinguish different pack sizes so you can pick the right item at the counter. The product list is a billing aid and does not track stock.",
      },
      {
        heading: "Handle a walk-in sale",
        text: "Open Create a bill, search for each product and check the quantities. A walk-in bill can be made without saving a customer. If someone wants their details on the bill, choose a saved customer or enter the name and phone as appropriate. Review the total before saving. Customers pay your shop directly. Once you receive payment, open the saved bill and record its payment mode.",
      },
      {
        heading: "Find and print a saved bill",
        text: "Use Bills to search by bill number or customer name. Open the bill and, after marking it paid, choose Open print view. In the browser print dialog, select the printer and matching paper size. Turn off browser headers and footers if they appear on the receipt. A printer driver may override the page size, so try a sample bill on your own equipment before relying on the settings.",
      },
    ],
  },
  tailors: {
    name: "Tailors",
    title: "Billing for tailors and alteration shops | BillEasy",
    description: "Learn how a tailoring shop can bill stitching and alterations, save customer details and print a paid bill with BillEasy.",
    introduction: "A tailoring shop often bills for work rather than a shelf item. A customer might bring a blouse for stitching, return for an alteration, or collect several garments together. BillEasy lets a shop owner describe those services as products, enter the quantities for a bill and keep a searchable record of the amount charged.",
    sections: [
      {
        heading: "Describe the work clearly",
        text: "In Products, create entries for services you offer, such as trouser hemming, sleeve shortening or blouse stitching. Set the unit price you normally charge for that service. If work varies by garment, use a clear service name and check the price before creating the bill. Keep separate entries for services that are priced differently so the printed bill is easy to understand.",
      },
      {
        heading: "Choose the right customer",
        text: "Save a customer name and phone in Customers when you expect to bill that person again. On a new bill, select the saved customer and add the services performed. If three trousers were hemmed, enter a quantity of three for that line. Add other work as separate lines. Check the quantities and total with the customer before saving the bill.",
      },
      {
        heading: "Record payment at collection",
        text: "Some customers collect finished garments later. A saved bill starts unpaid, so open it from Bills when the customer pays the shop. Choose Mark as paid and select the mode you recorded, such as cash or UPI. BillEasy does not collect the money or verify the transfer. If the status was recorded in error, the bill details allow you to confirm a change back to unpaid.",
      },
      {
        heading: "Print for the customer",
        text: "Set the shop name and address in a bill template. A thermal layout works for a short counter receipt, while A4 may suit a longer list of alterations. Paid bills have a print view that uses the details saved when the bill was created. Select the matching paper in the browser dialog and check the preview. Editing your template later will leave the earlier bill’s shop details intact.",
      },
    ],
  },
  "repair-shops": {
    name: "Repair shops",
    title: "Billing for repair shops | BillEasy",
    description: "Explore a repair-shop billing workflow for parts, service charges, saved customers and paid-bill printing in BillEasy.",
    introduction: "A repair bill may include a replacement part and the time spent fitting it. Keeping those charges on separate lines helps a customer understand the total at collection. BillEasy helps the owner of a repair counter make a bill from saved items and services, record its status and find the bill again when a customer asks about it.",
    sections: [
      {
        heading: "Prepare parts and labour entries",
        text: "Add commonly billed parts to Products with names that identify the item and its unit price. You can also add a service such as diagnostic check or fitting labour as a product. This makes it possible to put parts and labour on separate bill lines. Review each selected item and price before saving. BillEasy does not count parts in stock or manage repair jobs.",
      },
      {
        heading: "Make a bill for the repair",
        text: "Choose Create a bill and search the product list. Add the parts used and the labour charge, then adjust quantities to match the work. Select a saved customer if you need a name and phone on the bill. For a walk-in repair, you can leave the customer blank. Review the total and save when the details are correct. The saved bill receives its own number.",
      },
      {
        heading: "Use the bill number later",
        text: "When someone returns to the counter, ask for the bill number or search Bills by the saved customer name. Open the matching record to review the lines and payment status. Each shop account sees its own records. If a part is renamed in your product list later, the original bill still shows the name and price saved at the time it was created.",
      },
      {
        heading: "Mark paid and print",
        text: "After the customer pays your shop directly, mark the bill paid and choose the payment mode for your record. Then open the print view. A 58mm or 80mm layout can fit a thermal receipt, and A4 is available for a regular printer. Choose the matching paper in the print dialog and inspect the preview. The paid label records your action and does not confirm a payment arrived.",
      },
    ],
  },
  salons: {
    name: "Salons",
    title: "Billing for salons | BillEasy",
    description: "See how a salon can prepare service bills, reuse customer details and print receipts after recording payment with BillEasy.",
    introduction: "At a salon counter, a visit can include a haircut, a wash and another service. A clear bill lists what was provided and the total the customer owes the shop. BillEasy gives the owner a simple place to keep service prices, create bills for each visit and look up earlier records when needed.",
    sections: [
      {
        heading: "List the services you offer",
        text: "Use Products to save the services you bill regularly, such as a haircut, wash or facial. Set a unit price for each one and give it a name that is easy to find. If you sell a bottle of shampoo, you can add that as another product. Check prices when selecting items for a bill, especially if your service menu has changed.",
      },
      {
        heading: "Prepare the visit bill",
        text: "Open Create a bill and add the services provided during the visit. Adjust quantities when a bill covers more than one of the same item. You may save a customer name and phone for reuse, or make a walk-in bill without a customer record. Review the total before saving. The bill keeps the selected item details so later changes to your service list do not rewrite earlier bills.",
      },
      {
        heading: "Keep a record at checkout",
        text: "Customers pay the salon directly. Once you have received payment, open the bill and mark it paid with the mode you used to record the sale. BillEasy does not take a payment or store card or UPI details. Use Bills to find a previous record by its number or customer name. The dashboard also shows counts and totals for bills currently marked paid.",
      },
      {
        heading: "Choose a receipt layout",
        text: "In Bill templates, enter the salon name, address and any footer you want printed. Choose a 58mm or 80mm thermal layout if you have a receipt printer, or A4 for a regular printer. Paid bills can be opened in print view. Match the paper size in the browser dialog and check the preview before printing. Printer drivers can change the scale or margins, so test with your own printer.",
      },
    ],
  },
} satisfies Record<string, ShopGuide>;

export type ShopSlug = keyof typeof shopGuides;

export function isShopSlug(value: string): value is ShopSlug {
  return Object.hasOwn(shopGuides, value);
}

export const shopSlugs = Object.keys(shopGuides) as ShopSlug[];
