import { APIGatewayProxyEvent } from "aws-lambda";
import { ok } from "@lambda-project/shared";

export const helloPayments = async (event: APIGatewayProxyEvent) => {
  return ok({ message: "Hello from payments" });
};
