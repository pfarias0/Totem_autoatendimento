use Synthetix;

create table Produtos(
	id int primary key identity(1,1),
	nome varchar(40) not null,
	categoria varchar(40) not null,
	preco decimal(10,2) not null,
	descricao varchar(300)not null
);

create table usuarios(
	id int primary key identity(1,1),
	cargo varchar(30) not null,
	nome varchar(50) not null,
	cpf varchar(12) not null
);

create table pedidos(
	id int primary key identity(1,1),
	valor_total decimal(10,2) not null,
	numero_mesa int not null,
	status varchar(15) not null,
	hora varchar(8) not null,
	id_usuario int not null,

	foreign key(id_usuario)
	references usuarios(id)
);

create table produtos_pedidos (
	id int primary key identity(1,1),
	valor_unitario decimal(10,2) not null,
	quantidade int not null,
	id_produto int not null,
	id_pedido int not null,

	foreign key(id_produto)
	references produtos(id),
	foreign key (id_pedido)
	references pedidos(id)
);