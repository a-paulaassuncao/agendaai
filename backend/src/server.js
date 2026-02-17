const express = require("express");
const prisma = require("./prisma");

const app = express();
app.use(express.json());

// rota base
app.get("/", (req, res) => {
  res.send("API de Agendamentos com Prisma 🚀");
});

/**
 * GET /agendamentos
 * Busca agendamentos do banco
 */
app.get("/agendamentos", async (req, res) => {
  try {
    const agendamentos = await prisma.appointment.findMany({
      include: {
        user: true,
      },
    });

    res.json(agendamentos);
  } catch (error) {
    console.error(error);
    res.status(500).json({ erro: "Erro ao buscar agendamentos" });
  }
});

/**
 * POST /agendamentos
 * Cria um novo agendamento
 */
app.post("/agendamentos", async (req, res) => {
  const { nome, email, servico, data, hora } = req.body;

  try {
    // cria ou encontra usuário
    const user = await prisma.user.upsert({
      where: { email },
      update: { name: nome },
      create: {
        name: nome,
        email,
        password: "123456", // depois vamos tratar isso corretamente
      },
    });

    // cria agendamento
    const agendamento = await prisma.appointment.create({
      data: {
        service: servico,
        date: new Date(`${data}T${hora}`),
        userId: user.id,
      },
    });

    res.status(201).json({
      mensagem: "Agendamento criado com sucesso!",
      agendamento,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ erro: "Erro ao criar agendamento" });
  }
});

// servidor
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});
