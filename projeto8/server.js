require("dotenv").config();
const sequelize = require("./database");
const Menu = require("./models/Menu");
const Hero = require("./models/Hero");
const Produto = require("./models/Produto");
const Categoria = require("./models/Categoria");
Categoria.hasMany(Produto, { foreignKey: "idCategoria" });
Produto.belongsTo(Categoria, { foreignKey: "idCategoria" });
const Servico = require("./models/Servico");
const Sobre = require("./models/Sobre");
const Artigo = require("./models/Artigo");
const Numero = require("./models/Numero");
const Marca = require("./models/Marca");
const Case = require("./models/Case");
const Contato = require("./models/Contato");
const CallToAction = require("./models/CallToAction");
const Plano = require("./models/Plano");
const PlanoServico = require("./models/PlanoServico");
Plano.hasMany(PlanoServico, {
  foreignKey: "idPlano",
  as: "servicos",
});
PlanoServico.belongsTo(Plano, {
  foreignKey: "idPlano",
  as: "plano",
});
const Newsletter = require("./models/Newsletter");
const FaleConosco = require("./models/FaleConosco");
const { UniqueConstraintError, ValidationError } = require("sequelize");
const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const ROOT = __dirname;

app.set("view engine", "ejs");
app.set("views", path.join(ROOT, "views"));
app.use(express.static(path.join(__dirname, "public")));
app.use(
  "/assets",
  express.static(path.join(ROOT, "assets"), {
    maxAge: "1y",
    setHeaders: (res) => {
      res.setHeader("Cache-Control", "public, max-age=31536000");
    },
  }),
);

// let cacheCategorias = null;

// app.use(async (req, res, next) => {
//   if (!cacheCategorias) {
//     cacheCategorias = await Categoria.findAll({
//       order: [["nome", "ASC"]]
//     });
//   }
//   res.locals.categorias = cacheCategorias;
//   next();
// });

app.use(async (req, res, next) => {
  const categorias = await Categoria.findAll({
    include: [
      {
        model: Produto,
        attributes: [],
        required: true,
      },
    ],
    order: sequelize.random(),
    group: ["categorias.idCategoria"],
    limit: 4,
  });
  const servicos = await Servico.findAll({
    order: sequelize.random(),
    limit: 4,
  });
  const menus = await Menu.findAll({
    order: [["posicao", "ASC"]],
  });
  res.locals.categorias = categorias;
  res.locals.servicos = servicos;
  res.locals.menus = menus;
  next();
});

app.get(["/", "/home"], async (req, res) => {
  const hero = await Hero.findOne({
    raw: true,
  });
  const produtos = await Produto.findAll({
    order: [["nome", "ASC"]],
  });
  const servicos = await Servico.findAll({
    order: [["nome", "ASC"]],
  });
  const sobre = await Sobre.findOne({
    raw: true,
  });
  const artigos = await Artigo.findAll({
    order: [["idArtigo", "DESC"]],
    limit: 3,
  });
  const numeros = await Numero.findAll({
    order: [["idNumero", "ASC"]],
    limit: 4,
  });
  const marcas = await Marca.findAll({
    order: [["idMarca", "ASC"]],
    limit: 8,
  });
  const cases = await Case.findAll({
    order: [["idCase", "DESC"]],
    limit: 8,
  });
  const dados = await Contato.findAll({
    order: [["idContato", "ASC"]],
    limit: 3,
  });

  const callToAction = await CallToAction.findOne({
    raw: true,
  });

  const planos = await Plano.findAll({
    include: [
      {
        model: PlanoServico,
        as: "servicos",
      },
    ],
    order: [
      ["idPlano", "ASC"],
      [{ model: PlanoServico, as: "servicos" }, "idPlanoServico", "ASC"],
    ],
  });
  res.render("home", {
    hero,
    produtos,
    servicos,
    sobre,
    artigos,
    numeros,
    marcas,
    cases,
    dados,
    callToAction,
    planos,
  });
});

app.get("/produtos", async (req, res) => {
  const categoria = req.query.categoria;
  const where = {};
  if (categoria) {
    where.idCategoria = categoria;
  }
  const produtos = await Produto.findAll({
    where,
    order: [["nome", "ASC"]],
  });
  res.render("produtos", { produtos });
});

app.get("/sobre", (req, res) => {
  res.render("sobre");
});

// app.get("/servicos", (req, res) => {
//   res.render("servicos");
// });

app.get("/servicos", async (req, res) => {
  try {
    const servicos = await Servico.findAll({
      order: [["nome", "ASC"]],
      raw: true,
    });
    res.render("servicos", { servicos });
  } catch (erro) {
    console.error(erro);
    res.status(500).send("Erro ao carregar serviços");
  }
});

app.get("/blog", async (req, res) => {
  try {
    const artigos = await Artigo.findAll({
      order: [["idArtigo", "DESC"]],
      raw: true,
    });
    res.render("blog", { artigos });
  } catch (erro) {
    console.error(erro);
    res.status(500).send("Erro ao carregar artigos");
  }
});

app.get("/contato", (req, res) => {
  res.render("contato");
});

app.post(
  "/contato",
  express.urlencoded({ extended: false }),
  async (req, res) => {
    const { nome, email, telefone, mensagem } = req.body ?? {};
    if (
      ![nome, email, telefone, mensagem].every(
        (valor) => typeof valor === "string" && valor.trim(),
      )
    ) {
      return res.status(400).send("Preencha todos os campos.");
    }
    try {
      await FaleConosco.create({
        nome: nome.trim(),
        email: email.trim(),
        telefone: telefone.trim(),
        mensagem: mensagem.trim(),
      });
      return res.status(201).send("Mensagem registrada com sucesso!");
    } catch (erro) {
      if (erro instanceof ValidationError) {
        return res.status(400).send("Confira os dados do formulário.");
      }
      console.error("Erro ao salvar mensagem: ", erro.name);
      return res.status(500).send("Não foi possível salvar a mensagem.");
    }
  },
);

app.get("/carrinho", (req, res) => {
  res.render("carrinho");
});

app.get("/checkout", (req, res) => {
  res.render("checkout");
});

app.get("/obrigado", (req, res) => {
  res.render("obrigado");
});

// app.get("/servicos/adubacao-e-fertilizacao", (req, res) => {
//   res.render("servicos-adubacao-e-fertilizacao");
// });

// app.get("/servicos/controle-de-pragas", (req, res) => {
//   res.render("servicos-controle-de-pragas");
// });

// app.get("/servicos/corte-e-manutencao", (req, res) => {
//   res.render("servicos-corte-e-manutencao");
// });

app.get("/servicos/:slug", async (req, res) => {
  const { slug } = req.params;
  const servico = await Servico.findOne({
    where: { slug },
    raw: true,
  });
  if (!servico) {
    return res.status(404).render("404");
  }
  res.render("servico-detalhe", { servico });
});

app.get("/produtos/:slug", async (req, res) => {
  const { slug } = req.params;
  const categoria = await Categoria.findOne({
    where: { slug },
  });
  if (!categoria) {
    return res.status(404).render("404");
  }
  const produtos = await Produto.findAll({
    where: { idCategoria: categoria.idCategoria },
    order: [["nome", "ASC"]],
  });
  res.render("produtos", { produtos, categoria });
});

app.get("/blog/:slug", async (req, res) => {
  const { slug } = req.params;
  const artigo = await Artigo.findOne({
    where: { slug },
    raw: true,
  });
  if (!artigo) {
    return res.status(404).render("404");
  }
  res.render("artigo-detalhe", { artigo });
});

app.post(
  "/newsletter",
  express.urlencoded({ extended: false }),
  async (req, res) => {
    const emailRecebido = req.body?.email;
    console.log(emailRecebido);
    console.log(sequelize.options.timezone);
    if (typeof emailRecebido !== "string") {
      return res.status(400).send("Informe um e-mail válido.");
    }
    const email = emailRecebido.trim().toLowerCase();
    if (!email || email.length > 254) {
      return res.status(400).send("Informe um e-mail válido.");
    }
    try {
      await Newsletter.create({ email });
      return res.status(201).send("Inscrição confirmada!");
    } catch (erro) {
      if (erro instanceof UniqueConstraintError) {
        return res.status(409).send("Este e-mail já está inscrito.");
      }
      if (erro instanceof ValidationError) {
        return res.status(400).send("Informe um e-mail válido.");
      }
      console.error("Erro ao salvar inscrição na Newsletter:", erro.name);
      return res.status(500).send("Não foi possível concluir a inscrição.");
    }
  },
);

app.use((req, res) => {
  res.status(404).render("404");
});

const PORT = process.env.PORT;

(async () => {
  try {
    await sequelize.authenticate();
    console.log("Conectado ao MySQL com sucesso");
    await sequelize.sync();
  } catch (erro) {
    console.error("Erro ao conectar no MySQL:", erro);
  }
})();

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});
