
export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // API 1: Save a calculation
    if (url.pathname === "/api/calculate" && request.method === "POST") {
      try {
        const { number1, operator, number2 } = await request.json();

        const a = Number(number1);
        const b = Number(number2);

        if (
          !Number.isFinite(a) ||
          !Number.isFinite(b) ||
          !["+", "-", "*", "/"].includes(operator)
        ) {
          return Response.json(
            { error: "Invalid calculation input" },
            { status: 400 }
          );
        }

        if (operator === "/" && b === 0) {
          return Response.json(
            { error: "Cannot divide by zero" },
            { status: 400 }
          );
        }

        let result;

        switch (operator) {
          case "+":
            result = a + b;
            break;
          case "-":
            result = a - b;
            break;
          case "*":
            result = a * b;
            break;
          case "/":
            result = a / b;
            break;
        }

        if (!Number.isFinite(result)) {
          return Response.json(
            { error: "Invalid calculation result" },
            { status: 400 }
          );
        }

        await env.DB.prepare(
          `INSERT INTO calculations
           (number1, operator, number2, result)
           VALUES (?, ?, ?, ?)`
        )
          .bind(a, operator, b, result)
          .run();

        return Response.json({
          message: "Calculation saved successfully",
          result
        });
      } catch (error) {
        return Response.json(
          { error: "Unable to save calculation" },
          { status: 500 }
        );
      }
    }

    // API 2: Retrieve calculation history
    if (url.pathname === "/api/history" && request.method === "GET") {
      try {
        const { results } = await env.DB.prepare(
          `SELECT * FROM calculations
           ORDER BY id DESC
           LIMIT 100`
        ).all();

        return Response.json(results);
      } catch (error) {
        return Response.json(
          { error: "Unable to retrieve history" },
          { status: 500 }
        );
      }
    }

    // API 3: Delete calculation history
    if (url.pathname === "/api/history" && request.method === "DELETE") {
      try {
        await env.DB.prepare(
          "DELETE FROM calculations"
        ).run();

        return Response.json({
          message: "Calculation history deleted"
        });
      } catch (error) {
        return Response.json(
          { error: "Unable to delete history" },
          { status: 500 }
        );
      }
    }

    return Response.json(
      { error: "API endpoint not found" },
      { status: 404 }
    );
  }
};
