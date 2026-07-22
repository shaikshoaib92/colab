import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Role } from './entities/role.entity';
import { Permission } from './entities/permission.entity';
import { RolePermission } from './entities/role-permission.entity';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';

@Injectable()
export class RolesService {
  constructor(
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,
    @InjectRepository(Permission)
    private readonly permissionRepository: Repository<Permission>,
    @InjectRepository(RolePermission)
    private readonly rolePermissionRepository: Repository<RolePermission>,
  ) {}

  async create(createRoleDto: CreateRoleDto): Promise<Role | null> {
    const { permissionIds, ...roleData } = createRoleDto;
    const role = this.roleRepository.create(roleData);
    const savedRole = await this.roleRepository.save(role);

    if (permissionIds?.length) {
      const rolePermissions = permissionIds.map((permissionId) =>
        this.rolePermissionRepository.create({
          roleId: savedRole.id,
          permissionId,
        }),
      );
      await this.rolePermissionRepository.save(rolePermissions);
    }

    return this.findOne(savedRole.id);
  }

  async findAll(): Promise<Role[]> {
    return this.roleRepository.find({
      relations: { rolePermissions: { permission: true } },
    });
  }

  async findOne(id: string): Promise<Role | null> {
    return this.roleRepository.findOne({
      where: { id },
      relations: { rolePermissions: { permission: true } },
    });
  }

  async findByOrganization(organizationId: string): Promise<Role[]> {
    return this.roleRepository.find({
      where: { organizationId },
      relations: { rolePermissions: { permission: true } },
    });
  }

  async update(id: string, updateRoleDto: UpdateRoleDto): Promise<Role | null> {
    const { permissionIds, ...roleData } = updateRoleDto;
    await this.roleRepository.update(id, roleData);

    if (permissionIds) {
      await this.rolePermissionRepository.delete({ roleId: id });
      if (permissionIds.length) {
        const rolePermissions = permissionIds.map((permissionId) =>
          this.rolePermissionRepository.create({
            roleId: id,
            permissionId,
          }),
        );
        await this.rolePermissionRepository.save(rolePermissions);
      }
    }

    return this.findOne(id);
  }

  async remove(id: string): Promise<void> {
    await this.rolePermissionRepository.delete({ roleId: id });
    await this.roleRepository.delete(id);
  }

  async getRolePermissions(roleId: string): Promise<Permission[]> {
    const rolePermissions = await this.rolePermissionRepository.find({
      where: { roleId },
      relations: { permission: true },
    });
    return rolePermissions.map((rp) => rp.permission);
  }
}
