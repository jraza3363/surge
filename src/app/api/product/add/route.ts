import { connectDB } from "@/lib/mongodb";

import { NextRequest, NextResponse } from "next/server";
import { auth, currentUser } from "@clerk/nextjs/server";
import { v4 as uuidv4 } from "uuid";
import { Product } from "@/model/product/product";
import User from "@/model/user";
import { CreateActivity } from "@/actions/activity";

// export async function POST(req: NextRequest) {
//   try {
//     await connectDB();
//     const { userId } = await auth();

//     if (!userId) {
//       return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
//     }
//     const user = await currentUser();
//     // console.log(user);

//     const userEmail = user?.emailAddresses[0]?.emailAddress;
//     // console.log("userEmail", userEmail);

//     // Remove "@gmail.com" from the email
//     const isUser = await User.findOne({ email: userEmail });

//     const sanitizedEmail = userEmail?.split("@")[0];
//     console.log("sanitizedEmail", sanitizedEmail);
//     const uniquePart = uuidv4().replace(/-/g, "").substring(0, 8);

//     const productID = `${sanitizedEmail}-${uniquePart}`;

//     const newProduct = await Product.create({
//       statusData: {
//         statusType: "draft",
//         statusId: "67b4c5251314f17dbac57f05",
//       },
//       isFormCompleted: false,
//       userEmail,
//       productID,
//       userId: isUser?._id,
//     });

//     await CreateActivity(userEmail!, {
//       messageType: "project",
//       operation: "create",
//       productId: newProduct._id,
//     });

//     return NextResponse.json(
//       {
//         message: "Product created successfully",
//         product: newProduct,
//       },
//       { status: 201 }
//     );
//   } catch (error) {
//     console.error("Error creating product:", error);
//     return NextResponse.json(
//       { error: "Failed to create product" },
//       { status: 500 }
//     );
//   }
// }

export async function DELETE(req: NextRequest) {
  try {
    await connectDB();
    const { id } = await req.json();
    console.log("id", id);

    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const user = await currentUser();
    // console.log(user);
    const userEmail = user?.emailAddresses[0]?.emailAddress;

    const deleteProduct = await Product.findOneAndDelete({
      productID: id,
    });

    await CreateActivity(userEmail!, user?.firstName!, {
      messageType: "project",
      operation: "delete",
      productId: id,
    });

    return NextResponse.json(
      {
        message: "Product Deleted successfully",
      },
      { status: 202 }
    );
  } catch (error) {
    console.error("Error creating product:", error);
    return NextResponse.json(
      { error: "Failed to create product" },
      { status: 500 }
    );
  }
}
